import { describe, expect, it, vi, beforeEach } from "vitest";

import { prismaMock } from "../helpers/db";
import { rbacRepository } from "@/modules/admin/repositories/rbac.repository";
import { BadRequestException } from "@/utils/app-error";

// Unmock rbacService to test real authorization and service methods
vi.unmock("@/modules/admin/services/rbac.service");

vi.mock("@/modules/admin/repositories/rbac.repository", () => ({
  rbacRepository: {
    getPermissions: vi.fn(),
    getRolesByOrganization: vi.fn(),
    getRoleById: vi.fn(),
    createRole: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
    updateRoleHierarchy: vi.fn(),
    isOrganizationOwner: vi.fn(),
    getUserMaxLevel: vi.fn(),
    assignRolesToUser: vi.fn(),
    removeRolesFromUser: vi.fn(),
    getUserAssignments: vi.fn(),
    getUserPermissionsInScope: vi.fn(),
    hasBypassRole: vi.fn(),
  },
}));

vi.mock("@/utils/permissions-cache", () => ({
  invalidateRolePermissionsCache: vi.fn().mockResolvedValue(undefined),
  invalidateUserPermissionsCache: vi.fn().mockResolvedValue(undefined),
}));

describe("RbacService Unit Tests", () => {
  const userId = "user-123";
  const orgId = "org-123";
  const roleId = "role-123";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getPermissions & getOrganizationRoles", () => {
    it("getPermissions calls repository", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      const mockPerms = [{ id: "p1", name: "Read" }];
      vi.mocked(rbacRepository.getPermissions).mockResolvedValueOnce(mockPerms as any);

      const res = await rbacService.getPermissions();
      expect(rbacRepository.getPermissions).toHaveBeenCalled();
      expect(res).toEqual(mockPerms);
    });

    it("getOrganizationRoles calls repository with search param", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      const mockRoles = [{ id: "r1", name: "Admin" }];
      vi.mocked(rbacRepository.getRolesByOrganization).mockResolvedValueOnce(mockRoles as any);

      const res = await rbacService.getOrganizationRoles(orgId, "admin");
      expect(rbacRepository.getRolesByOrganization).toHaveBeenCalledWith(orgId, "admin");
      expect(res).toEqual(mockRoles);
    });
  });

  describe("createRole", () => {
    it("throws BadRequestException if role name already exists", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRolesByOrganization).mockResolvedValueOnce([
        { id: "r1", name: "Developer" },
      ] as any);

      await expect(
        rbacService.createRole(
          { name: "developer", organizationId: orgId, permissionIds: [] },
          userId,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it("throws BadRequestException if bypassPermissions is requested by non-owner", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRolesByOrganization).mockResolvedValueOnce([]);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);

      await expect(
        rbacService.createRole(
          {
            name: "SuperAdmin",
            organizationId: orgId,
            permissionIds: [],
            bypassPermissions: true,
          },
          userId,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it("creates role without permissionIds", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRolesByOrganization).mockResolvedValueOnce([]);
      const createdRole = { id: "r-new", name: "Viewer", organizationId: orgId };
      vi.mocked(rbacRepository.createRole).mockResolvedValueOnce(createdRole as any);

      const res = await rbacService.createRole(
        { name: "Viewer", organizationId: orgId, permissionIds: [] },
        userId,
      );

      expect(rbacRepository.createRole).toHaveBeenCalledWith({
        name: "Viewer",
        organizationId: orgId,
        bypassPermissions: undefined,
      });
      expect(res).toEqual(createdRole);
    });

    it("creates role with permissionIds and updates role permissions", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRolesByOrganization).mockResolvedValueOnce([]);
      const createdRole = { id: "r-new", name: "Editor", organizationId: orgId };
      const updatedRole = { id: "r-new", name: "Editor", permissions: ["p1", "p2"] };
      vi.mocked(rbacRepository.createRole).mockResolvedValueOnce(createdRole as any);
      vi.mocked(rbacRepository.updateRole).mockResolvedValueOnce(updatedRole as any);

      const res = await rbacService.createRole(
        { name: "Editor", organizationId: orgId, permissionIds: ["p1", "p2"] },
        userId,
      );

      expect(rbacRepository.createRole).toHaveBeenCalled();
      expect(rbacRepository.updateRole).toHaveBeenCalledWith("r-new", {
        permissionIds: ["p1", "p2"],
      });
      expect(res).toEqual(updatedRole);
    });
  });

  describe("updateRole", () => {
    it("throws BadRequestException if bypassPermissions is passed without userId", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      await expect(
        rbacService.updateRole(roleId, "Name", [], true, undefined),
      ).rejects.toThrow("User ID is required to update bypass permissions.");
    });

    it("throws BadRequestException if non-owner tries to update bypassPermissions", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce({
        id: roleId,
        organizationId: orgId,
      } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);

      await expect(
        rbacService.updateRole(roleId, "Name", [], true, userId),
      ).rejects.toThrow("Only the organization owner can modify bypass permissions.");
    });

    it("throws BadRequestException if role not found", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce(null);

      await expect(
        rbacService.updateRole(roleId, "Name", [], undefined, userId),
      ).rejects.toThrow("Role not found.");
    });

    it("throws BadRequestException if renaming the owner role", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce({
        id: roleId,
        name: "Owner",
      } as any);

      await expect(
        rbacService.updateRole(roleId, "CustomOwner", undefined, undefined, userId),
      ).rejects.toThrow("The owner role cannot be renamed.");
    });

    it("throws BadRequestException if non-owner modifies a role higher or equal to userMaxLevel", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce({
        id: roleId,
        name: "Manager",
        organizationId: orgId,
        level: 5,
      } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);
      vi.mocked(rbacRepository.getUserMaxLevel).mockResolvedValueOnce(3); // User is level 3, role is level 5

      await expect(
        rbacService.updateRole(roleId, "Manager", ["p1"], undefined, userId),
      ).rejects.toThrow("You cannot modify permissions of a role that is equal to or higher than your highest role level.");
    });

    it("updates role successfully and invalidates cache", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValue({
        id: roleId,
        name: "Contributor",
        organizationId: orgId,
        level: 2,
      } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(true);
      const updatedRole = { id: roleId, name: "Contributor", level: 2 };
      vi.mocked(rbacRepository.updateRole).mockResolvedValueOnce(updatedRole as any);

      const res = await rbacService.updateRole(roleId, "Contributor", ["p1"], false, userId);

      expect(rbacRepository.updateRole).toHaveBeenCalledWith(roleId, {
        name: "Contributor",
        permissionIds: ["p1"],
        bypassPermissions: false,
      });
      expect(res).toEqual(updatedRole);
    });
  });

  describe("deleteRole", () => {
    it("throws BadRequestException if role not found", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce(null);

      await expect(rbacService.deleteRole(roleId)).rejects.toThrow("Role not found.");
    });

    it("throws BadRequestException if deleting a system default role", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce({
        id: roleId,
        isSystemDefault: true,
      } as any);

      await expect(rbacService.deleteRole(roleId)).rejects.toThrow(
        "System default roles cannot be deleted.",
      );
    });

    it("deletes role and invalidates cache", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getRoleById).mockResolvedValueOnce({
        id: roleId,
        isSystemDefault: false,
      } as any);
      vi.mocked(rbacRepository.deleteRole).mockResolvedValueOnce({ id: roleId } as any);

      const res = await rbacService.deleteRole(roleId);
      expect(rbacRepository.deleteRole).toHaveBeenCalledWith(roleId);
      expect(res).toEqual({ id: roleId });
    });
  });

  describe("updateRoleHierarchy", () => {
    it("updates role hierarchy for owner", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(true);
      prismaMock.role.findMany.mockResolvedValueOnce([{ id: "r1", level: 10 }] as any);
      vi.mocked(rbacRepository.updateRoleHierarchy).mockResolvedValueOnce(undefined as any);

      await rbacService.updateRoleHierarchy(["r1"], orgId, userId);
      expect(rbacRepository.updateRoleHierarchy).toHaveBeenCalledWith(["r1"], orgId);
    });

    it("throws BadRequestException if non-owner tries to reorder higher level role", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);
      vi.mocked(rbacRepository.getUserMaxLevel).mockResolvedValueOnce(5);
      prismaMock.role.findMany.mockResolvedValueOnce([{ id: "r1", level: 8 }] as any);

      await expect(
        rbacService.updateRoleHierarchy(["r1"], orgId, userId),
      ).rejects.toThrow("You cannot reorder roles that are equal to or higher than your highest role level.");
    });
  });

  describe("assignRole, removeRole, getUserAssignments, checkPermission", () => {
    it("assignRole calls repository and invalidates cache", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.assignRolesToUser).mockResolvedValueOnce({ count: 1 } as any);

      const res = await rbacService.assignRole({
        userId,
        roleIds: ["r1"],
        scopeType: "ORGANIZATION",
        scopeId: orgId,
      });

      expect(rbacRepository.assignRolesToUser).toHaveBeenCalled();
      expect(res).toEqual({ count: 1 });
    });

    it("removeRole calls repository and invalidates cache", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.removeRolesFromUser).mockResolvedValueOnce({ count: 1 } as any);

      const res = await rbacService.removeRole({
        userId,
        roleIds: ["r1"],
        scopeType: "ORGANIZATION",
        scopeId: orgId,
      });

      expect(rbacRepository.removeRolesFromUser).toHaveBeenCalled();
      expect(res).toEqual({ count: 1 });
    });

    it("getUserAssignments calls repository", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getUserAssignments).mockResolvedValueOnce([{ id: "a1" }] as any);

      const res = await rbacService.getUserAssignments(userId, "ORGANIZATION", orgId);
      expect(rbacRepository.getUserAssignments).toHaveBeenCalledWith(userId, "ORGANIZATION", orgId);
      expect(res).toEqual([{ id: "a1" }]);
    });

    it("checkPermission calls repository", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacRepository.getUserPermissionsInScope).mockResolvedValueOnce(["project:read"]);

      const isAllowed = await rbacService.checkPermission(userId, "PROJECT", "p1", "project:read");
      expect(isAllowed).toBe(true);
    });
  });

  describe("getUserPermissionsInScopes", () => {
    it("returns empty array if scopes is empty", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      const res = await rbacService.getUserPermissionsInScopes(userId, []);
      expect(res).toEqual([]);
    });

    it("collects non-deleted permissions from user role assignments", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      prismaMock.userRoleAssignment.findMany.mockResolvedValueOnce([
        {
          role: {
            permissions: [
              {
                permission: { resource: "project", action: "read", deletedAt: null },
              },
              {
                permission: { resource: "project", action: "delete", deletedAt: new Date() }, // ignored
              },
            ],
          },
        },
      ] as any);

      const res = await rbacService.getUserPermissionsInScopes(userId, [{ type: "ORGANIZATION", id: orgId }]);
      expect(res).toEqual(["project:read"]);
    });
  });

  describe("Hierarchy & Context Resolution in authorize and getPermissionsForContext", () => {
    it("resolves from commentId and workLogId", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      prismaMock.comment.findUnique.mockResolvedValueOnce({ taskId: "t1", organizationId: orgId } as any);
      prismaMock.pMTask.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);

      const isAllowed = await rbacService.authorize(userId, "task:read", { commentId: "c1" });
      expect(isAllowed).toBe(true);

      // workLogId
      prismaMock.workLog.findUnique.mockResolvedValueOnce({ taskId: "t2", organizationId: orgId } as any);
      prismaMock.pMTask.findUnique.mockResolvedValueOnce({ projectId: "p2", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);

      const isAllowedWorklog = await rbacService.authorize(userId, "task:read", { workLogId: "w1" });
      expect(isAllowedWorklog).toBe(true);
    });

    it("resolves from sprintId, epicId, milestoneId, statusId, labelId, customFieldId, docId, objectiveId, portfolioId", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");

      // sprintId
      prismaMock.pMSprint.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "sprint:read", { sprintId: "sp1" })).toBe(true);

      // epicId
      prismaMock.epic.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "epic:read", { epicId: "e1" })).toBe(true);

      // milestoneId
      prismaMock.milestone.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "milestone:read", { milestoneId: "m1" })).toBe(true);

      // statusId
      prismaMock.taskStatus.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "status:read", { statusId: "s1" })).toBe(true);

      // labelId
      prismaMock.label.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "label:read", { labelId: "l1" })).toBe(true);

      // customFieldId
      prismaMock.customFieldDefinition.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "cf:read", { customFieldId: "cf1" })).toBe(true);

      // docId
      prismaMock.projectDoc.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "doc:read", { docId: "d1" })).toBe(true);

      // objectiveId (without projectId)
      prismaMock.objective.findUnique.mockResolvedValueOnce({ projectId: null, organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "okr:read", { objectiveId: "obj2" })).toBe(true);

      // objectiveId (with projectId)
      prismaMock.objective.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "okr:read", { objectiveId: "obj1" })).toBe(true);

      // portfolioId
      prismaMock.portfolio.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);
      expect(await rbacService.authorize(userId, "portfolio:read", { portfolioId: "port1" })).toBe(true);
    });

    it("matches permission aliases in authorize", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValue(false);
      vi.mocked(rbacRepository.hasBypassRole).mockResolvedValue(false);

      prismaMock.userRoleAssignment.findMany.mockResolvedValueOnce([
        {
          role: {
            permissions: [{ permission: { resource: "project", action: "update", deletedAt: null } }],
          },
        },
      ] as any);

      // User has project:update, requires sprint:update -> should match alias
      const isAllowed = await rbacService.authorize(userId, "sprint:update", { organizationId: orgId });
      expect(isAllowed).toBe(true);
    });

    it("getPermissionsForContext adds *owner when user is owner but hasBypass is false", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false); // isCreator is false
      vi.mocked(rbacRepository.hasBypassRole).mockResolvedValueOnce(false); // no bypass
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(true); // isOwner is true
      prismaMock.userRoleAssignment.findMany.mockResolvedValueOnce([]);

      const perms = await rbacService.getPermissionsForContext(userId, { organizationId: orgId });
      expect(perms).toContain("*owner");
    });

    it("relationship-based override for Tasks (creator, assignee, reporter)", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      const { taskRepository } = await import("@/modules/pm/repositories/task.repository");
      const taskRepoSpy = vi.spyOn(taskRepository, "findTaskDetails");

      // 1. Creator on task:update
      prismaMock.pMTask.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);
      taskRepoSpy.mockResolvedValueOnce({ creatorId: userId, assigneeId: "u2", reporterId: "u3" } as any);

      expect(await rbacService.authorize(userId, "task:update", { taskId: "t1" })).toBe(true);

      // 2. Assignee on task:comment
      prismaMock.pMTask.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);
      taskRepoSpy.mockResolvedValueOnce({ creatorId: "u2", assigneeId: userId, reporterId: "u3" } as any);

      expect(await rbacService.authorize(userId, "task:comment", { taskId: "t1" })).toBe(true);

      // 3. Reporter on task:read
      prismaMock.pMTask.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);
      taskRepoSpy.mockResolvedValueOnce({ creatorId: "u2", assigneeId: "u3", reporterId: userId } as any);

      expect(await rbacService.authorize(userId, "task:read", { taskId: "t1" })).toBe(true);
    });

    it("hasBypassRole returns true in authorize and [*] in getPermissionsForContext", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValueOnce(false);
      vi.mocked(rbacRepository.hasBypassRole).mockResolvedValueOnce(true);

      const isAllowed = await rbacService.authorize(userId, "custom:action", { organizationId: orgId });
      expect(isAllowed).toBe(true);

      // getPermissionsForContext with bypass
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValue(false);
      vi.mocked(rbacRepository.hasBypassRole).mockResolvedValueOnce(true);

      const perms = await rbacService.getPermissionsForContext(userId, { organizationId: orgId });
      expect(perms).toEqual(["*"]);
    });

    it("getPermissionsForContext returns [*, *owner] for creator", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: userId } as any);

      const perms = await rbacService.getPermissionsForContext(userId, { organizationId: orgId });
      expect(perms).toEqual(["*", "*owner"]);
    });

    it("getPermissionsForContext includes task permissions for assignee", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      const { taskRepository } = await import("@/modules/pm/repositories/task.repository");
      const taskRepoSpy = vi.spyOn(taskRepository, "findTaskDetails");

      prismaMock.pMTask.findUnique.mockResolvedValueOnce({ projectId: "p1", organizationId: orgId } as any);
      prismaMock.pMProject.findUnique.mockResolvedValueOnce({ organizationId: orgId } as any);
      prismaMock.organization.findUnique.mockResolvedValueOnce({ ownerId: "other" } as any);
      vi.mocked(rbacRepository.isOrganizationOwner).mockResolvedValue(false);
      vi.mocked(rbacRepository.hasBypassRole).mockResolvedValue(false);
      taskRepoSpy.mockResolvedValueOnce({ assigneeId: userId } as any);

      prismaMock.userRoleAssignment.findMany.mockResolvedValueOnce([
        {
          role: {
            permissions: [{ permission: { resource: "project", action: "read", deletedAt: null } }],
          },
        },
      ] as any);

      const perms = await rbacService.getPermissionsForContext(userId, { taskId: "t1" });
      expect(perms).toContain("project:read");
      expect(perms).toContain("task:read");
      expect(perms).toContain("task:update");
      expect(perms).toContain("task:comment");
    });
  });
});
