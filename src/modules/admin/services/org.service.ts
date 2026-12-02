import { mediaService } from "@/core/media/media.service";
import { logger } from "@/lib/logger";
import { redis } from "@/lib/redis";
import prisma from "@/lib/prisma";
import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";
import { orgRepository } from "@/modules/admin/repositories/org.repository";
import { BadRequestException, ForbiddenException, NotFoundException, UnauthorizedException } from "@/utils/app-error";

export const orgService = {
  async setupOrganization(
    userId: string,
    session: { id: string; token: string },
    data: { name: string; slug: string; workspaceName?: string },
    file?: Express.Multer.File,
  ) {
    // Check if the user and session exist in the primary database (prevents errors from stale cached Redis sessions)
    const [dbUser, dbSession] = await Promise.all([
      orgRepository.findUserById(userId),
      orgRepository.findSessionById(session.id),
    ]);

    if (!dbUser || !dbSession) {
      throw new UnauthorizedException(
        "Unauthorized: Session is stale or invalid in the database. Please log out and log in again.",
      );
    }

    // 1. Check if user already owns an organization
    const existingOrg = await orgRepository.findOwnerMember(userId);
    if (existingOrg) {
      throw new BadRequestException(
        "You have already created an organization.",
      );
    }

    // 2. Check if slug is taken
    const existingSlug = await orgRepository.findOrgBySlug(data.slug);
    if (existingSlug) {
      throw new BadRequestException("This URL slug is already taken.");
    }

    // 3. Create Org, Member (Owner), and Update Session inside a single Transaction
    const result = await orgRepository.createOrganizationWithOwner({
      name: data.name,
      slug: data.slug,
      userId,
      sessionId: session.id,
    });

    // 4. Handle Logo Upload (if file is present)
    if (file) {
      try {
        const media = await mediaService.addMedia(
          "Organization",
          result.org.id,
          {
            buffer: file.buffer,
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
          },
          "logo",
        );

        const url = mediaService.generateUrl(media);
        if (url) {
          await orgRepository.updateOrgLogo(result.org.id, url);
          result.org.logo = url;
        }
      } catch (mediaError) {
        logger.error(
          { mediaError, orgId: result.org.id },
          "Failed to process logo upload during org setup",
        );
      }
    }

    // 5. Invalidate Redis session cache and populate org slug cache
    try {
      await Promise.all([
        redis.del(session.token),
        redis.del(`active-sessions-${userId}`),
        redis.set(`org_slug_valid:${data.slug.toLowerCase().trim()}`, "true", "EX", 3600),
      ]);
    } catch (redisError) {
      logger.error(
        { redisError },
        "Failed to update Redis cache during org setup",
      );
    }

    return result;
  },

  async deleteOrganization(orgId: string, requestingUserId: string) {
    // 1. Verify org exists and is not already soft-deleted
    const org = await orgRepository.findOrgById(orgId);
    if (!org) {
      throw new NotFoundException("Organization not found");
    }
    if (org.deletedAt) {
      throw new BadRequestException("Organization is already deleted");
    }

    // 2. Only the owner is allowed to delete the organization
    if (org.ownerId !== requestingUserId) {
      throw new ForbiddenException(
        "Forbidden: Only the organization owner can delete the organization.",
      );
    }

    // 3. Soft-delete the organization record
    const deleted = await orgRepository.softDeleteOrganization(orgId);

    // 4. Update Redis org slug validation cache
    if (org.slug) {
      try {
        await redis.set(`org_slug_valid:${org.slug.toLowerCase().trim()}`, "false", "EX", 3600);
      } catch (redisError) {
        logger.error({ redisError }, "Failed to update Redis cache during org deletion");
      }
    }

    // 5. Fire Kafka event — PM consumer will cascade soft-delete PM domain data
    await kafkaClient.publish(KAFKA_TOPICS.ORGANIZATION_DELETED, {
      organizationId: orgId,
      deletedAt: deleted.deletedAt,
      triggeredBy: requestingUserId,
    });

    logger.info({ orgId, requestingUserId }, "Organization soft-deleted and Kafka event published");

    return deleted;
  },

  async validateSlugPublic(slug: string): Promise<boolean> {
    const normalizedSlug = slug.toLowerCase().trim();
    const cacheKey = `org_slug_valid:${normalizedSlug}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached !== null) {
        return cached === "true";
      }
    } catch (error) {
      logger.warn({ error, slug: normalizedSlug }, "Redis lookup failed for validateSlugPublic, falling back to DB");
    }

    const org = await orgRepository.findOrgBySlug(normalizedSlug);
    const isValid = !!(org && !org.deletedAt);

    try {
      await redis.set(cacheKey, isValid ? "true" : "false", "EX", 3600);
    } catch (error) {
      logger.warn({ error, slug: normalizedSlug }, "Failed to cache validateSlugPublic in Redis");
    }

    return isValid;
  },

  async getUserOrganizations(userId: string) {
    return prisma.organization.findMany({
      where: {
        deletedAt: null,
        OR: [
          { ownerId: userId },
          { userOrgs: { some: { userId } } },
          { userRoleAssignments: { some: { userId } } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        ownerId: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  },
};
