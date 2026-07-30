import prisma from "@/lib/prisma";

import { rbacRepository } from "./rbac.repository";

export const orgRepository = {
  async findOwnerMember(userId: string) {
    return prisma.userRoleAssignment.findFirst({
      where: {
        userId,
        scopeType: "ORGANIZATION",
        role: {
          name: "owner",
        },
      },
    });
  },

  findOrgBySlug(slug: string) {
    return prisma.organization.findUnique({
      where: { slug },
    });
  },

  findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  findSessionById(id: string) {
    return prisma.session.findUnique({
      where: { id },
    });
  },

  updateOrgLogo(orgId: string, logoUrl: string) {
    return prisma.organization.update({
      where: { id: orgId },
      data: { logo: logoUrl },
    });
  },

  createOrganizationWithOwner(data: {
    name: string;
    slug: string;
    userId: string;
    sessionId: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: data.name,
          slug: data.slug,
          logo: null,
          ownerId: data.userId,
        },
      });

      await tx.userOrganization.create({
        data: {
          organizationId: org.id,
          userId: data.userId,
          role: "ORG_ADMIN",
        },
      });

      await rbacRepository.seedOrgDefaultRoles(tx, org.id);

      const ownerRole = await tx.role.findFirst({
        where: { organizationId: org.id, name: "owner" },
      });

      if (ownerRole) {
        await tx.userRoleAssignment.create({
          data: {
            userId: data.userId,
            roleId: ownerRole.id,
            scopeType: "ORGANIZATION",
            scopeId: org.id,
            organizationId: org.id,
          },
        });
      }

      await tx.session.update({
        where: { id: data.sessionId },
        data: { activeOrganizationId: org.id },
      });

      return { org };
    });
  },

  createOrganizationWithOwnerAndWorkspace(data: {
    name: string;
    slug: string;
    workspaceName?: string;
    userId: string;
    sessionId: string;
  }) {
    return this.createOrganizationWithOwner(data);
  },

  findOrgById(id: string) {
    return prisma.organization.findUnique({
      where: { id },
    });
  },

  softDeleteOrganization(orgId: string) {
    return prisma.organization.update({
      where: { id: orgId },
      data: { deletedAt: new Date() },
    });
  },
};
