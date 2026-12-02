import { describe, expect, it, vi, beforeEach } from "vitest";

import { prismaMock } from "../helpers/db";
import { orgService } from "../../src/modules/admin/services/org.service";
import { BadRequestException, ForbiddenException, NotFoundException } from "@/utils/app-error";

const { orgRepositoryMock } = vi.hoisted(() => ({
  orgRepositoryMock: {
    findUserById: vi.fn(),
    findSessionById: vi.fn(),
    findOwnerMember: vi.fn(),
    findOrgBySlug: vi.fn(),
    findOrgById: vi.fn(),
    createOrganizationWithOwner: vi.fn(),
    updateOrgLogo: vi.fn(),
    softDeleteOrganization: vi.fn(),
  },
}));

const { mediaServiceMock } = vi.hoisted(() => ({
  mediaServiceMock: {
    addMedia: vi.fn(),
    generateUrl: vi.fn(),
  },
}));

const { redisMock } = vi.hoisted(() => ({
  redisMock: {
    del: vi.fn(),
    get: vi.fn(),
    set: vi.fn(),
  },
}));

const { kafkaClientMock } = vi.hoisted(() => ({
  kafkaClientMock: {
    publish: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock("@/modules/admin/repositories/org.repository", () => ({
  orgRepository: orgRepositoryMock,
}));

vi.mock("@/core/media/media.service", () => ({
  mediaService: mediaServiceMock,
}));

vi.mock("@/lib/redis", () => ({
  redis: redisMock,
}));

vi.mock("@/lib/kafka/kafka.client", () => ({
  kafkaClient: kafkaClientMock,
}));

vi.mock("@/lib/logger", () => ({
  logger: {
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
  },
}));

describe("OrgService", () => {
  const userId = "user-1";
  const session = { id: "session-1", token: "token-abc" };
  const data = { name: "Acme Inc", slug: "acme" };

  const mockOrgResult = {
    org: { id: "org-1", name: "Acme Inc", logo: null },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("setupOrganization", () => {
    it("throws UnauthorizedException when user or session not found in DB", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce(null);
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });

      await expect(
        orgService.setupOrganization(userId, session, data),
      ).rejects.toThrow("Unauthorized: Session is stale or invalid");
    });

    it("throws UnauthorizedException when session not found", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce(null);

      await expect(
        orgService.setupOrganization(userId, session, data),
      ).rejects.toThrow("Unauthorized: Session is stale or invalid");
    });

    it("throws BadRequestException if user already owns an org", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce({
        id: "org-existing",
      });

      await expect(
        orgService.setupOrganization(userId, session, data),
      ).rejects.toThrow("You have already created an organization.");
    });

    it("throws BadRequestException if slug is already taken", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce({ id: "org-taken" });

      await expect(
        orgService.setupOrganization(userId, session, data),
      ).rejects.toThrow("This URL slug is already taken.");
    });

    it("creates org successfully without a logo file", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce(null);
      orgRepositoryMock.createOrganizationWithOwner.mockResolvedValueOnce(
        mockOrgResult,
      );
      redisMock.del.mockResolvedValue(undefined);
      redisMock.set.mockResolvedValue(undefined);

      const result = await orgService.setupOrganization(userId, session, data);

      expect(
        orgRepositoryMock.createOrganizationWithOwner,
      ).toHaveBeenCalledWith({
        name: data.name,
        slug: data.slug,
        userId,
        sessionId: session.id,
      });
      expect(result).toEqual(mockOrgResult);
      expect(redisMock.del).toHaveBeenCalledTimes(2);
    });

    it("creates org and uploads logo when file is provided", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce(null);
      orgRepositoryMock.createOrganizationWithOwner.mockResolvedValueOnce(
        { ...mockOrgResult },
      );
      mediaServiceMock.addMedia.mockResolvedValueOnce({
        id: "media-1",
        key: "path/logo.png",
        provider: "s3",
      });
      mediaServiceMock.generateUrl.mockReturnValueOnce(
        "https://cdn.example.com/logo.png",
      );
      orgRepositoryMock.updateOrgLogo.mockResolvedValueOnce(undefined);
      redisMock.del.mockResolvedValue(undefined);
      redisMock.set.mockResolvedValue(undefined);

      const file = {
        buffer: Buffer.from("fake"),
        originalname: "logo.png",
        mimetype: "image/png",
        size: 100,
      } as Express.Multer.File;

      const result = await orgService.setupOrganization(
        userId,
        session,
        data,
        file,
      );

      expect(mediaServiceMock.addMedia).toHaveBeenCalled();
      expect(orgRepositoryMock.updateOrgLogo).toHaveBeenCalledWith(
        "org-1",
        "https://cdn.example.com/logo.png",
      );
      expect(result.org.logo).toBe("https://cdn.example.com/logo.png");
    });

    it("handles logo upload error gracefully (does not throw)", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce(null);
      orgRepositoryMock.createOrganizationWithOwner.mockResolvedValueOnce(
        mockOrgResult,
      );
      mediaServiceMock.addMedia.mockRejectedValueOnce(new Error("S3 error"));
      redisMock.del.mockResolvedValue(undefined);
      redisMock.set.mockResolvedValue(undefined);

      const file = {
        buffer: Buffer.from("fake"),
        originalname: "logo.png",
        mimetype: "image/png",
        size: 100,
      } as Express.Multer.File;

      const result = await orgService.setupOrganization(
        userId,
        session,
        data,
        file,
      );
      expect(result).toEqual(mockOrgResult);
      expect(orgRepositoryMock.updateOrgLogo).not.toHaveBeenCalled();
    });

    it("handles Redis invalidation error gracefully (does not throw)", async () => {
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce(null);
      orgRepositoryMock.createOrganizationWithOwner.mockResolvedValueOnce(
        mockOrgResult,
      );
      redisMock.del.mockRejectedValue(new Error("Redis down"));

      const result = await orgService.setupOrganization(userId, session, data);
      expect(result).toEqual(mockOrgResult);
    });

    it("skips logo update when generateUrl returns null/falsy", async () => {
      const freshResult = {
        org: { id: "org-1", name: "Acme Inc", logo: null },
      };
      orgRepositoryMock.findUserById.mockResolvedValueOnce({ id: userId });
      orgRepositoryMock.findSessionById.mockResolvedValueOnce({
        id: "session-1",
      });
      orgRepositoryMock.findOwnerMember.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce(null);
      orgRepositoryMock.createOrganizationWithOwner.mockResolvedValueOnce(
        freshResult,
      );
      mediaServiceMock.addMedia.mockResolvedValueOnce({
        id: "media-1",
        key: "path/logo.png",
        provider: "s3",
      });
      mediaServiceMock.generateUrl.mockReturnValueOnce(null);
      redisMock.del.mockResolvedValue(undefined);
      redisMock.set.mockResolvedValue(undefined);

      const file = {
        buffer: Buffer.from("fake"),
        originalname: "logo.png",
        mimetype: "image/png",
        size: 100,
      } as Express.Multer.File;

      const result = await orgService.setupOrganization(
        userId,
        session,
        data,
        file,
      );
      expect(orgRepositoryMock.updateOrgLogo).not.toHaveBeenCalled();
      expect(result.org.logo).toBeNull();
    });
  });

  describe("deleteOrganization", () => {
    it("throws NotFoundException if org not found", async () => {
      orgRepositoryMock.findOrgById.mockResolvedValueOnce(null);

      await expect(
        orgService.deleteOrganization("org-999", userId),
      ).rejects.toThrow(NotFoundException);
    });

    it("throws BadRequestException if org is already deleted", async () => {
      orgRepositoryMock.findOrgById.mockResolvedValueOnce({
        id: "org-1",
        deletedAt: new Date(),
      });

      await expect(
        orgService.deleteOrganization("org-1", userId),
      ).rejects.toThrow(BadRequestException);
    });

    it("throws ForbiddenException if user is not the owner", async () => {
      orgRepositoryMock.findOrgById.mockResolvedValueOnce({
        id: "org-1",
        ownerId: "someone-else",
        deletedAt: null,
      });

      await expect(
        orgService.deleteOrganization("org-1", userId),
      ).rejects.toThrow(ForbiddenException);
    });

    it("soft deletes organization, updates redis, and publishes kafka event", async () => {
      const org = {
        id: "org-1",
        ownerId: userId,
        slug: "acme-corp",
        deletedAt: null,
      };
      orgRepositoryMock.findOrgById.mockResolvedValueOnce(org);
      const deletedDate = new Date();
      orgRepositoryMock.softDeleteOrganization.mockResolvedValueOnce({
        id: "org-1",
        deletedAt: deletedDate,
      });
      redisMock.set.mockResolvedValueOnce(undefined);

      const res = await orgService.deleteOrganization("org-1", userId);

      expect(orgRepositoryMock.softDeleteOrganization).toHaveBeenCalledWith("org-1");
      expect(redisMock.set).toHaveBeenCalledWith("org_slug_valid:acme-corp", "false", "EX", 3600);
      expect(kafkaClientMock.publish).toHaveBeenCalledWith(
        "organization.deleted",
        {
          organizationId: "org-1",
          deletedAt: deletedDate,
          triggeredBy: userId,
        },
      );
      expect(res.id).toBe("org-1");
    });

    it("handles Redis error during delete without failing", async () => {
      const org = {
        id: "org-1",
        ownerId: userId,
        slug: "acme-corp",
        deletedAt: null,
      };
      orgRepositoryMock.findOrgById.mockResolvedValueOnce(org);
      orgRepositoryMock.softDeleteOrganization.mockResolvedValueOnce({
        id: "org-1",
        deletedAt: new Date(),
      });
      redisMock.set.mockRejectedValueOnce(new Error("Redis down"));

      const res = await orgService.deleteOrganization("org-1", userId);
      expect(res.id).toBe("org-1");
    });
  });

  describe("validateSlugPublic", () => {
    it("returns true from Redis cache hit", async () => {
      redisMock.get.mockResolvedValueOnce("true");

      const isValid = await orgService.validateSlugPublic("acme");
      expect(isValid).toBe(true);
      expect(redisMock.get).toHaveBeenCalledWith("org_slug_valid:acme");
      expect(orgRepositoryMock.findOrgBySlug).not.toHaveBeenCalled();
    });

    it("returns false from Redis cache hit", async () => {
      redisMock.get.mockResolvedValueOnce("false");

      const isValid = await orgService.validateSlugPublic("acme");
      expect(isValid).toBe(false);
      expect(orgRepositoryMock.findOrgBySlug).not.toHaveBeenCalled();
    });

    it("falls back to DB when Redis get fails or misses and caches valid org", async () => {
      redisMock.get.mockRejectedValueOnce(new Error("Redis error"));
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce({ id: "org-1", deletedAt: null });
      redisMock.set.mockResolvedValueOnce(undefined);

      const isValid = await orgService.validateSlugPublic("acme");

      expect(isValid).toBe(true);
      expect(orgRepositoryMock.findOrgBySlug).toHaveBeenCalledWith("acme");
      expect(redisMock.set).toHaveBeenCalledWith("org_slug_valid:acme", "true", "EX", 3600);
    });

    it("returns false when DB org is deleted and caches false", async () => {
      redisMock.get.mockResolvedValueOnce(null);
      orgRepositoryMock.findOrgBySlug.mockResolvedValueOnce({ id: "org-1", deletedAt: new Date() });
      redisMock.set.mockRejectedValueOnce(new Error("Redis set error")); // handles set error gracefully

      const isValid = await orgService.validateSlugPublic("deleted-org");

      expect(isValid).toBe(false);
      expect(orgRepositoryMock.findOrgBySlug).toHaveBeenCalledWith("deleted-org");
    });
  });

  describe("getUserOrganizations", () => {
    it("fetches organizations where user is owner, member, or assigned role", async () => {
      const mockOrgs = [
        { id: "org-1", name: "Org 1", slug: "org-1", logo: null, ownerId: userId, createdAt: new Date() },
      ];
      prismaMock.organization.findMany.mockResolvedValueOnce(mockOrgs as any);

      const result = await orgService.getUserOrganizations(userId);

      expect(prismaMock.organization.findMany).toHaveBeenCalledWith({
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
      expect(result).toEqual(mockOrgs);
    });
  });
});
