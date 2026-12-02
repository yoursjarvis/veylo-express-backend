import { describe, expect, it, vi, beforeEach } from "vitest";

import {
  resolveSession,
  verifyWorkspaceAdmin,
  verifyProjectAccess,
  verifyProjectAdmin,
} from "@/core/middleware/project-access.middleware";
import { rbacService } from "@/modules/admin/services/rbac.service";
import {
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from "@/utils/app-error";

const { getSessionMock, prismaMock, betterAuthHeadersMock } = vi.hoisted(
  () => ({
    getSessionMock: vi.fn(),
    prismaMock: {
      pMProject: {
        findUnique: vi.fn(),
        findUniqueWithTrashed: vi.fn(),
      },
      organization: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
      },
      session: {
        update: vi.fn(),
      },
    },
    betterAuthHeadersMock: vi.fn().mockReturnValue(new Headers()),
  }),
);

vi.mock("../../src/lib/auth/auth", () => ({
  auth: {
    api: {
      getSession: getSessionMock,
    },
  },
}));

vi.mock("../../src/lib/prisma", () => ({
  default: prismaMock,
}));

vi.mock("../../src/lib/auth/node-headers", () => ({
  betterAuthHeaders: betterAuthHeadersMock,
}));

describe("project-access middleware utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(rbacService.authorize).mockResolvedValue(true);
  });

  describe("resolveSession", () => {
    it("UT-PA-01: throws UnauthorizedException when no user is present in session", async () => {
      getSessionMock.mockResolvedValueOnce(null);
      const req: unknown = {};

      await expect(resolveSession(req)).rejects.toThrow(UnauthorizedException);
    });

    it("UT-PA-02: throws BadRequestException when user has no active organization", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: null },
      });
      const req: unknown = {};

      await expect(resolveSession(req)).rejects.toThrow(BadRequestException);
    });

    it("UT-PA-03: returns activeOrgId and userId on success", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      const req: unknown = {};

      const result = await resolveSession(req);
      expect(result).toEqual({ activeOrgId: "org-1", userId: "user-1" });
    });
  });

  describe("verifyWorkspaceAdmin", () => {
    it("UT-WA-01: returns context if caller is an Org Owner/Admin", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });

      const req: unknown = {};
      const ctx = await verifyWorkspaceAdmin(req, "org-1");

      expect(ctx).toEqual({ activeOrgId: "org-1", userId: "user-1" });
      expect(rbacService.authorize).toHaveBeenCalledWith(
        "user-1",
        "organization:update",
        {
          organizationId: "org-1",
        },
      );
    });

    it("UT-WA-02: returns context if caller is an Org Admin", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });

      const req: unknown = {};
      const ctx = await verifyWorkspaceAdmin(req, "org-1");

      expect(ctx).toEqual({ activeOrgId: "org-1", userId: "user-1" });
      expect(rbacService.authorize).toHaveBeenCalledWith(
        "user-1",
        "organization:update",
        {
          organizationId: "org-1",
        },
      );
    });

    it("UT-WA-03: throws ForbiddenException if caller has no admin permissions", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      vi.mocked(rbacService.authorize).mockResolvedValueOnce(false);

      const req: unknown = {};
      await expect(verifyWorkspaceAdmin(req, "org-1")).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe("verifyProjectAccess", () => {
    it("UT-PA-04: throws NotFoundException if project does not exist", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      prismaMock.pMProject.findUnique.mockResolvedValueOnce(null);

      const req: unknown = {};
      await expect(verifyProjectAccess(req, "proj-1")).rejects.toThrow(
        NotFoundException,
      );
    });

    it("UT-PA-05: returns context if project exists and user is Org Owner/Admin", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      const project = { id: "proj-1", organizationId: "org-1" };
      prismaMock.pMProject.findUnique.mockResolvedValueOnce(project);

      const req: unknown = {};
      const ctx = await verifyProjectAccess(req, "proj-1");

      expect(ctx).toEqual({ activeOrgId: "org-1", userId: "user-1", project });
      expect(rbacService.authorize).toHaveBeenCalledWith(
        "user-1",
        "project:read",
        {
          organizationId: "org-1",
          projectId: "proj-1",
        },
      );
    });

    it("UT-PA-06: returns context if project exists and user is Org Admin", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      const project = { id: "proj-1", organizationId: "org-1" };
      prismaMock.pMProject.findUnique.mockResolvedValueOnce(project);

      const req: unknown = {};
      const ctx = await verifyProjectAccess(req, "proj-1");

      expect(ctx).toEqual({ activeOrgId: "org-1", userId: "user-1", project });
      expect(rbacService.authorize).toHaveBeenCalledWith(
        "user-1",
        "project:read",
        {
          organizationId: "org-1",
          projectId: "proj-1",
        },
      );
    });

    it("UT-PA-07: returns context if project exists and user is direct Project Member", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      const project = { id: "proj-1", organizationId: "org-1" };
      prismaMock.pMProject.findUnique.mockResolvedValueOnce(project);

      const req: unknown = {};
      const ctx = await verifyProjectAccess(req, "proj-1");

      expect(ctx).toEqual({ activeOrgId: "org-1", userId: "user-1", project });
      expect(rbacService.authorize).toHaveBeenCalledWith(
        "user-1",
        "project:read",
        {
          organizationId: "org-1",
          projectId: "proj-1",
        },
      );
    });

    it("UT-PA-08: throws ForbiddenException if user has no project access", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "user-1" },
        session: { activeOrganizationId: "org-1" },
      });
      const project = { id: "proj-1", organizationId: "org-1" };
      prismaMock.pMProject.findUnique.mockResolvedValueOnce(project);
      vi.mocked(rbacService.authorize).mockResolvedValueOnce(false);

      const req: unknown = {};
      await expect(verifyProjectAccess(req, "proj-1")).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe("verifyProjectAdmin", () => {
    it("UT-PA-09: throws NotFoundException if project is missing", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "admin-1" },
        session: { activeOrganizationId: "org-1" },
      });
      prismaMock.pMProject.findUniqueWithTrashed.mockResolvedValueOnce(null);
      const req: unknown = {};
      await expect(verifyProjectAdmin(req, "proj-missing")).rejects.toThrow(
        NotFoundException,
      );
    });

    it("UT-PA-10: verifies project admin permissions using org admin utility", async () => {
      getSessionMock.mockResolvedValueOnce({
        user: { id: "admin-1" },
        session: { activeOrganizationId: "org-1" },
      });
      const project = { id: "proj-1", organizationId: "org-1" };
      prismaMock.pMProject.findUniqueWithTrashed.mockResolvedValueOnce(project);

      const req: unknown = {};
      const ctx = await verifyProjectAdmin(req, "proj-1");

      expect(ctx).toEqual({ activeOrgId: "org-1", userId: "admin-1", project });
      expect(rbacService.authorize).toHaveBeenCalledWith(
        "admin-1",
        "project:update",
        {
          organizationId: "org-1",
          projectId: "proj-1",
        },
      );
    });
  });
});
