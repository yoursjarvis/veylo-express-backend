import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "../helpers/db";
import { projectController } from "@/modules/pm/controllers/project.controller";
import { projectService } from "@/modules/pm/services/project.service";
import { pmRbacAdapter } from "@/modules/pm/adapters/pm-rbac.adapter";
import { pmAuditAdapter } from "@/modules/pm/events/pm-audit.adapter";
import * as projectAccessMiddleware from "@/core/middleware/project-access.middleware";
import { BadRequestException, ForbiddenException, NotFoundException } from "@/utils/app-error";

vi.mock("@/core/middleware/async-handler.middleware", () => ({
  asyncHandler: (fn: any) => fn,
}));

vi.mock("@/modules/pm/services/project.service", () => ({
  projectService: {
    createProject: vi.fn(),
    getProjectTemplates: vi.fn(),
    getProjectTemplateBySlug: vi.fn(),
    getProjects: vi.fn(),
    getOrgProjects: vi.fn(),
    getProject: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn(),
    restoreProject: vi.fn(),
    forceDeleteProject: vi.fn(),
    getProjectMembers: vi.fn(),
    addProjectMembers: vi.fn(),
    removeProjectMember: vi.fn(),
    getProjectVault: vi.fn(),
    addVaultService: vi.fn(),
    deleteVaultService: vi.fn(),
    restoreVaultService: vi.fn(),
    forceDeleteVaultService: vi.fn(),
    addOrUpdateVaultItem: vi.fn(),
    updateVaultItem: vi.fn(),
    deleteVaultItem: vi.fn(),
    restoreVaultItem: vi.fn(),
    forceDeleteVaultItem: vi.fn(),
    uploadProjectFile: vi.fn(),
    getProjectFiles: vi.fn(),
    deleteProjectFile: vi.fn(),
    getAutomationRules: vi.fn(),
    createAutomationRule: vi.fn(),
    updateAutomationRule: vi.fn(),
    deleteAutomationRule: vi.fn(),
    restoreAutomationRule: vi.fn(),
    forceDeleteAutomationRule: vi.fn(),
  },
}));

vi.mock("@/modules/pm/adapters/pm-rbac.adapter", () => ({
  pmRbacAdapter: {
    authorize: vi.fn(),
  },
}));

vi.mock("@/modules/pm/events/pm-audit.adapter", () => ({
  pmAuditAdapter: {
    log: vi.fn(),
  },
}));

vi.mock("@/lib/auth/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue({
        user: { id: "user-123", name: "Test User" },
      }),
    },
  },
}));

describe("ProjectController Unit Tests", () => {
  const userId = "user-123";
  const activeOrgId = "org-123";
  const projectId = "proj-123";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(projectAccessMiddleware, "resolveSession").mockResolvedValue({
      userId,
      activeOrgId,
    });
    vi.spyOn(projectAccessMiddleware, "verifyProjectAccess").mockResolvedValue({
      project: { id: projectId, organizationId: activeOrgId, title: "Test Proj" },
      activeOrgId,
      userId,
    } as any);
    vi.spyOn(projectAccessMiddleware, "verifyProjectAdmin").mockResolvedValue({
      project: { id: projectId, organizationId: activeOrgId, title: "Test Proj" },
      activeOrgId,
      userId,
    } as any);
    vi.spyOn(projectAccessMiddleware, "verifyOrgAdmin").mockResolvedValue({
      activeOrgId,
      userId,
    } as any);
  });

  function createMockRes() {
    const res: any = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  }

  describe("getOrgProjects", () => {
    it("fetches organization projects with filters", async () => {
      const mockResult = { data: [{ id: "p1" }], total: 1 };
      vi.mocked(projectService.getOrgProjects).mockResolvedValueOnce(mockResult as any);

      const req: any = {
        params: { organizationId: activeOrgId },
        query: { status: "on_track", search: "Alpha", page: "1", limit: "10" },
      };
      const res = createMockRes();

      await projectController.getOrgProjects(req, res);

      expect(projectService.getOrgProjects).toHaveBeenCalledWith(
        activeOrgId,
        userId,
        expect.objectContaining({ status: "on_track", search: "Alpha", page: 1, limit: 10 }),
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true, data: mockResult }),
      );
    });
  });

  describe("updateProject with startDate permission check and audit log", () => {
    it("throws ForbiddenException if startDate is supplied but lacks project:create permission", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacService.authorize).mockResolvedValueOnce(false);

      const req: any = {
        params: { id: projectId },
        body: { startDate: new Date().toISOString(), title: "Started Project" },
      };
      const res = createMockRes();

      await expect(projectController.updateProject(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("updates project and logs audit event when startDate check passes", async () => {
      const { rbacService } = await import("@/modules/admin/services/rbac.service");
      vi.mocked(rbacService.authorize).mockResolvedValueOnce(true);

      const updatedProj = { id: projectId, title: "Started Project", organizationId: activeOrgId };
      vi.mocked(projectService.updateProject).mockResolvedValueOnce(updatedProj as any);

      const req: any = {
        params: { id: projectId },
        body: { startDate: new Date().toISOString(), title: "Started Project" },
      };
      const res = createMockRes();

      await projectController.updateProject(req, res);

      expect(projectService.updateProject).toHaveBeenCalled();
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "UPDATE_PROJECT",
          entityId: projectId,
        }),
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true, data: updatedProj }),
      );
    });
  });

  describe("deleteProject, restoreProject, forceDeleteProject", () => {
    it("deletes project and emits audit log", async () => {
      const deletedProj = { id: projectId, title: "Del Proj", organizationId: activeOrgId };
      vi.mocked(projectService.deleteProject).mockResolvedValueOnce(deletedProj as any);

      const req: any = { params: { id: projectId } };
      const res = createMockRes();

      await projectController.deleteProject(req, res);

      expect(projectService.deleteProject).toHaveBeenCalledWith(projectId);
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: "DELETE_PROJECT", entityId: projectId }),
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("restores project and emits audit log", async () => {
      const restoredProj = { id: projectId, title: "Restored Proj", organizationId: activeOrgId };
      vi.mocked(projectService.restoreProject).mockResolvedValueOnce(restoredProj as any);

      const req: any = { params: { id: projectId } };
      const res = createMockRes();

      await projectController.restoreProject(req, res);

      expect(projectService.restoreProject).toHaveBeenCalledWith(projectId);
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: "RESTORE_PROJECT", entityId: projectId }),
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("force deletes project and emits audit log", async () => {
      const deletedProj = { id: projectId, title: "Force Del Proj", organizationId: activeOrgId };
      vi.mocked(projectService.forceDeleteProject).mockResolvedValueOnce(deletedProj as any);

      const req: any = { params: { id: projectId } };
      const res = createMockRes();

      await projectController.forceDeleteProject(req, res);

      expect(projectService.forceDeleteProject).toHaveBeenCalledWith(projectId);
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: "FORCE_DELETE_PROJECT", entityId: projectId }),
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
  });

  describe("bulkProjectsAction", () => {
    it("throws BadRequestException if projectIds is empty or not array", async () => {
      const req: any = { body: { projectIds: [], action: "update-status" } };
      const res = createMockRes();

      await expect(projectController.bulkProjectsAction(req, res)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("throws BadRequestException if some projects not found", async () => {
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([{ id: "p1" }] as any);

      const req: any = { body: { projectIds: ["p1", "p2"], action: "update-status" } };
      const res = createMockRes();

      await expect(projectController.bulkProjectsAction(req, res)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("throws ForbiddenException if user lacks permission on any project", async () => {
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);

      const req: any = { body: { projectIds: ["p1"], action: "delete" } };
      const res = createMockRes();

      await expect(projectController.bulkProjectsAction(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("throws BadRequestException if force-delete on non-trashed project", async () => {
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId, deletedAt: null },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);

      const req: any = { body: { projectIds: ["p1"], action: "force-delete" } };
      const res = createMockRes();

      await expect(projectController.bulkProjectsAction(req, res)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("executes update-status bulk action (including completed status endDate)", async () => {
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId, status: "in_progress" },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(projectService.updateProject).mockResolvedValueOnce({ id: "p1", status: "completed" } as any);

      const req: any = {
        body: { projectIds: ["p1"], action: "update-status", payload: { status: "completed" } },
      };
      const res = createMockRes();

      await projectController.bulkProjectsAction(req, res);

      expect(projectService.updateProject).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({ status: "completed", endDate: expect.any(String) }),
      );
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: "UPDATE_PROJECT_STATUS" }),
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("executes start bulk action", async () => {
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(projectService.updateProject).mockResolvedValueOnce({ id: "p1", status: "on_track" } as any);

      const req: any = {
        body: { projectIds: ["p1"], action: "start" },
      };
      const res = createMockRes();

      await projectController.bulkProjectsAction(req, res);

      expect(projectService.updateProject).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({ status: "on_track", startDate: expect.any(String) }),
      );
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: "START_PROJECT" }),
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("executes assign-members bulk action", async () => {
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(projectService.addProjectMembers).mockResolvedValueOnce([{ id: "pm-1" }] as any);

      const req: any = {
        body: { projectIds: ["p1"], action: "assign-members", payload: { userIds: ["u1", "u2"] } },
      };
      const res = createMockRes();

      await projectController.bulkProjectsAction(req, res);

      expect(projectService.addProjectMembers).toHaveBeenCalledWith(
        "p1",
        activeOrgId,
        ["u1", "u2"],
        userId,
      );
      expect(pmAuditAdapter.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: "ADD_PROJECT_MEMBERS" }),
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("executes delete, restore, and force-delete bulk actions", async () => {
      // 1. Delete
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(projectService.deleteProject).mockResolvedValueOnce({ id: "p1" } as any);

      const req1: any = { body: { projectIds: ["p1"], action: "delete" } };
      const res1 = createMockRes();
      await projectController.bulkProjectsAction(req1, res1);
      expect(projectService.deleteProject).toHaveBeenCalledWith("p1");

      // 2. Restore
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId, deletedAt: new Date() },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(projectService.restoreProject).mockResolvedValueOnce({ id: "p1" } as any);

      const req2: any = { body: { projectIds: ["p1"], action: "restore" } };
      const res2 = createMockRes();
      await projectController.bulkProjectsAction(req2, res2);
      expect(projectService.restoreProject).toHaveBeenCalledWith("p1");

      // 3. Force-delete
      prismaMock.pMProject.findManyWithTrashed.mockResolvedValueOnce([
        { id: "p1", title: "Project 1", organizationId: activeOrgId, deletedAt: new Date() },
      ] as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(projectService.forceDeleteProject).mockResolvedValueOnce({ id: "p1" } as any);

      const req3: any = { body: { projectIds: ["p1"], action: "force-delete" } };
      const res3 = createMockRes();
      await projectController.bulkProjectsAction(req3, res3);
      expect(projectService.forceDeleteProject).toHaveBeenCalledWith("p1");
    });
  });

  describe("Vault Services & Items CRUD", () => {
    it("restoreVaultService & forceDeleteVaultService", async () => {
      const req: any = { params: { id: projectId, serviceId: "vs-1" } };
      const res = createMockRes();

      await projectController.restoreVaultService(req, res);
      expect(projectService.restoreVaultService).toHaveBeenCalledWith("vs-1");

      await projectController.forceDeleteVaultService(req, res);
      expect(projectService.forceDeleteVaultService).toHaveBeenCalledWith("vs-1");
    });

    it("restoreVaultItem & forceDeleteVaultItem", async () => {
      const req: any = { params: { id: projectId, itemId: "vi-1" } };
      const res = createMockRes();

      await projectController.restoreVaultItem(req, res);
      expect(projectService.restoreVaultItem).toHaveBeenCalledWith("vi-1");

      await projectController.forceDeleteVaultItem(req, res);
      expect(projectService.forceDeleteVaultItem).toHaveBeenCalledWith("vi-1");
    });
  });

  describe("Automation Rules CRUD", () => {
    it("getAutomationRules", async () => {
      vi.mocked(projectService.getAutomationRules).mockResolvedValueOnce([{ id: "rule-1" }] as any);
      const req: any = { params: { id: projectId } };
      const res = createMockRes();

      await projectController.getAutomationRules(req, res);

      expect(projectService.getAutomationRules).toHaveBeenCalledWith(projectId);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("createAutomationRule", async () => {
      vi.mocked(projectService.createAutomationRule).mockResolvedValueOnce({ id: "rule-1" } as any);
      const req: any = { params: { id: projectId }, body: { triggerType: "TASK_STATUS_CHANGED" } };
      const res = createMockRes();

      await projectController.createAutomationRule(req, res);

      expect(projectService.createAutomationRule).toHaveBeenCalledWith(projectId, req.body);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("updateAutomationRule", async () => {
      vi.mocked(projectService.updateAutomationRule).mockResolvedValueOnce({ id: "rule-1" } as any);
      const req: any = { params: { id: projectId, ruleId: "rule-1" }, body: { isActive: false } };
      const res = createMockRes();

      await projectController.updateAutomationRule(req, res);

      expect(projectService.updateAutomationRule).toHaveBeenCalledWith("rule-1", req.body);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("deleteAutomationRule", async () => {
      const req: any = { params: { id: projectId, ruleId: "rule-1" } };
      const res = createMockRes();

      await projectController.deleteAutomationRule(req, res);

      expect(projectService.deleteAutomationRule).toHaveBeenCalledWith("rule-1");
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("restoreAutomationRule", async () => {
      const req: any = { params: { id: projectId, ruleId: "rule-1" } };
      const res = createMockRes();

      await projectController.restoreAutomationRule(req, res);

      expect(projectService.restoreAutomationRule).toHaveBeenCalledWith("rule-1");
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("forceDeleteAutomationRule", async () => {
      const req: any = { params: { id: projectId, ruleId: "rule-1" } };
      const res = createMockRes();

      await projectController.forceDeleteAutomationRule(req, res);

      expect(projectService.forceDeleteAutomationRule).toHaveBeenCalledWith("rule-1");
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
  });
});
