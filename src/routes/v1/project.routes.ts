import { Router } from "express";

import { PERMISSIONS } from "@/core/constants/permissions";
import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { upload } from "@/core/middleware/upload.middleware";
import { projectController } from "@/modules/pm/controllers/project.controller";

export const projectRoutes = Router();

// Projects management
projectRoutes.post(
  "/organizations/:organizationId/projects",
  requireAuth,
  projectController.createProject,
);
projectRoutes.get(
  "/organizations/:organizationId/projects",
  requireAuth,
  projectController.getProjects,
);

projectRoutes.get("/project-templates", projectController.getProjectTemplates);
projectRoutes.get(
  "/project-templates/:slug",
  projectController.getProjectTemplateBySlug,
);

projectRoutes.post(
  "/projects/bulk",
  requireAuth,
  projectController.bulkProjectsAction,
);

projectRoutes.get(
  "/projects/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_READ, extractContext),
  projectController.getProject,
);
projectRoutes.patch(
  "/projects/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_UPDATE, extractContext),
  projectController.updateProject,
);
projectRoutes.delete(
  "/projects/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DELETE, extractContext),
  projectController.deleteProject,
);
projectRoutes.post(
  "/projects/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_RESTORE, extractContext),
  projectController.restoreProject,
);
projectRoutes.delete(
  "/projects/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_FORCE_DELETE, extractContext),
  projectController.forceDeleteProject,
);

// PMProject Members
projectRoutes.get(
  "/projects/:id/members",
  requireAuth,
  projectController.getProjectMembers,
);
projectRoutes.post(
  "/projects/:id/members",
  requireAuth,
  projectController.addProjectMembers,
);
projectRoutes.delete(
  "/projects/:id/members/:userId",
  requireAuth,
  projectController.removeProjectMember,
);

// PMProject Vault
projectRoutes.get(
  "/projects/:id/vault",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_VAULT_READ, extractContext),
  projectController.getProjectVault,
);
projectRoutes.post(
  "/projects/:id/vault/services",
  requireAuth,
  projectController.addVaultService,
);
projectRoutes.delete(
  "/projects/:id/vault/services/:serviceId",
  requireAuth,
  projectController.deleteVaultService,
);
projectRoutes.post(
  "/projects/:id/vault/services/:serviceId/restore",
  requireAuth,
  projectController.restoreVaultService,
);
projectRoutes.delete(
  "/projects/:id/vault/services/:serviceId/force",
  requireAuth,
  projectController.forceDeleteVaultService,
);

// Vault Items
projectRoutes.post(
  "/projects/:id/vault/services/:serviceId/items",
  requireAuth,
  projectController.addOrUpdateVaultItem,
);
projectRoutes.patch(
  "/projects/:id/vault/items/:itemId",
  requireAuth,
  projectController.updateVaultItem,
);
projectRoutes.delete(
  "/projects/:id/vault/items/:itemId",
  requireAuth,
  projectController.deleteVaultItem,
);
projectRoutes.post(
  "/projects/:id/vault/items/:itemId/restore",
  requireAuth,
  projectController.restoreVaultItem,
);
projectRoutes.delete(
  "/projects/:id/vault/items/:itemId/force",
  requireAuth,
  projectController.forceDeleteVaultItem,
);

// PMProject Files
projectRoutes.post(
  "/projects/:id/files",
  requireAuth,
  upload.single("file"),
  projectController.uploadProjectFile,
);
projectRoutes.get(
  "/projects/:id/files",
  requireAuth,
  projectController.getProjectFiles,
);
projectRoutes.delete(
  "/projects/:id/files/:fileId",
  requireAuth,
  projectController.deleteProjectFile,
);

// PMProject Automation Rules
projectRoutes.get(
  "/projects/:id/automation-rules",
  requireAuth,
  projectController.getAutomationRules,
);
projectRoutes.post(
  "/projects/:id/automation-rules",
  requireAuth,
  projectController.createAutomationRule,
);
projectRoutes.put(
  "/projects/:id/automation-rules/:ruleId",
  requireAuth,
  projectController.updateAutomationRule,
);
projectRoutes.delete(
  "/projects/:id/automation-rules/:ruleId",
  requireAuth,
  projectController.deleteAutomationRule,
);
projectRoutes.post(
  "/projects/:id/automation-rules/:ruleId/restore",
  requireAuth,
  projectController.restoreAutomationRule,
);
projectRoutes.delete(
  "/projects/:id/automation-rules/:ruleId/force",
  requireAuth,
  projectController.forceDeleteAutomationRule,
);
