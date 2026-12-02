import { beforeEach, describe, expect, it, vi } from "vitest";

import { extractContext } from "@/core/middleware/rbac.middleware";

import { prismaMock } from "../helpers/db";

// Unmock rbacService to test real authorization logic
vi.unmock("@/modules/admin/services/rbac.service");

describe("Sprint Permission & Context Resolution", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.pMSprint.findUnique.mockResolvedValue(null);
    prismaMock.organization.findUnique.mockResolvedValue(null);
    prismaMock.userRoleAssignment.findFirst.mockResolvedValue(null);
    prismaMock.userRoleAssignment.findMany.mockResolvedValue([]);
  });

  describe("extractContext", () => {
    it("extracts sprintId correctly from /sprints/:id path and does not confuse with organizationId", () => {
      const mockReq: any = {
        originalUrl: "/api/v1/pm/sprints/01a03d76-83b6-7385-af98-aab66016da77",
        baseUrl: "/api/v1/pm",
        path: "/sprints/01a03d76-83b6-7385-af98-aab66016da77",
        params: {
          id: "01a03d76-83b6-7385-af98-aab66016da77",
        },
      };

      const context = extractContext(mockReq);
      expect(context.sprintId).toBe("01a03d76-83b6-7385-af98-aab66016da77");
      expect(context.organizationId).toBeUndefined();
      expect(context.projectId).toBeUndefined();
    });

    it("extracts projectId correctly from /projects/:id", () => {
      const mockReq: any = {
        originalUrl: "/api/v1/projects/proj-123",
        baseUrl: "/api/v1",
        path: "/projects/proj-123",
        params: {
          id: "proj-123",
        },
      };

      const context = extractContext(mockReq);
      expect(context.projectId).toBe("proj-123");
      expect(context.organizationId).toBeUndefined();
    });
  });

  describe("rbacService.authorize with Sprint Context", () => {
    const ownerUserId = "user-owner-uuid";
    const memberUserId = "user-member-uuid";
    const orgId = "org-123-uuid";
    const projId = "proj-123-uuid";
    const sprintId = "01a03d76-83b6-7385-af98-aab66016da77";

    it("authorizes Organization Owner (ownerId === userId) on sprint update without checking specific permissions", async () => {
      const { rbacService } =
        await import("@/modules/admin/services/rbac.service");

      prismaMock.pMSprint.findUnique.mockResolvedValueOnce({
        id: sprintId,
        projectId: projId,
        organizationId: orgId,
      });

      prismaMock.organization.findUnique.mockResolvedValueOnce({
        id: orgId,
        ownerId: ownerUserId,
      });

      const isAllowed = await rbacService.authorize(
        ownerUserId,
        "project:update",
        { sprintId },
      );

      expect(isAllowed).toBe(true);
      expect(prismaMock.pMSprint.findUnique).toHaveBeenCalledWith({
        where: { id: sprintId },
        select: { projectId: true, organizationId: true },
      });
      expect(prismaMock.organization.findUnique).toHaveBeenCalledWith({
        where: { id: orgId },
        select: { ownerId: true },
      });
    });

    it("authorizes member with project:update permission on sprint update", async () => {
      const { rbacService } =
        await import("@/modules/admin/services/rbac.service");

      prismaMock.pMSprint.findUnique.mockResolvedValueOnce({
        id: sprintId,
        projectId: projId,
        organizationId: orgId,
      });

      prismaMock.organization.findUnique.mockResolvedValue({
        id: orgId,
        ownerId: "someone-else",
      });

      prismaMock.userRoleAssignment.findFirst.mockResolvedValue(null);

      prismaMock.userRoleAssignment.findMany.mockImplementation((args: any) => {
        if (args?.where?.role?.bypassPermissions) {
          return Promise.resolve([]);
        }
        return Promise.resolve([
          {
            userId: memberUserId,
            role: {
              deletedAt: null,
              permissions: [
                {
                  permission: {
                    resource: "project",
                    action: "update",
                    deletedAt: null,
                  },
                },
              ],
            },
          },
        ]);
      });

      const isAllowed = await rbacService.authorize(
        memberUserId,
        "project:update",
        { sprintId },
      );

      expect(isAllowed).toBe(true);
    });

    it("denies member without project:update or sprint:update permission", async () => {
      const { rbacService } =
        await import("@/modules/admin/services/rbac.service");

      prismaMock.pMSprint.findUnique.mockResolvedValue({
        id: sprintId,
        projectId: projId,
        organizationId: orgId,
      });

      prismaMock.organization.findUnique.mockResolvedValue({
        id: orgId,
        ownerId: "someone-else",
      });

      prismaMock.userRoleAssignment.findFirst.mockResolvedValue(null);

      prismaMock.userRoleAssignment.findMany.mockImplementation((args: any) => {
        if (args?.where?.role?.bypassPermissions === true) {
          return Promise.resolve([]);
        }
        if (args?.include?.role) {
          return Promise.resolve([
            {
              userId: memberUserId,
              role: {
                deletedAt: null,
                permissions: [
                  {
                    permission: {
                      resource: "project",
                      action: "read",
                      deletedAt: null,
                    },
                  },
                ],
              },
            },
          ]);
        }
        return Promise.resolve([]);
      });

      const isAllowed = await rbacService.authorize(
        memberUserId,
        "project:update",
        { sprintId },
      );

      expect(isAllowed).toBe(false);
    });
  });
});
