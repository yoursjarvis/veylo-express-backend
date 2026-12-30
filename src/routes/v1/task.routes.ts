import { Router } from "express";

import { PERMISSIONS } from "@/core/constants/permissions";
import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { upload } from "@/core/middleware/upload.middleware";
import { notificationController } from "@/modules/core/controllers/notification.controller";
import { checklistTemplateController } from "@/modules/pm/controllers/checklist-template.controller";
import { dependencyController } from "@/modules/pm/controllers/dependency.controller";
import { epicController } from "@/modules/pm/controllers/epic.controller";
import { labelController } from "@/modules/pm/controllers/label.controller";
import { milestoneController } from "@/modules/pm/controllers/milestone.controller";
import { slackWebhookController } from "@/modules/pm/controllers/slack-webhook.controller";
import { sprintController } from "@/modules/pm/controllers/sprint.controller";
import { taskExtrasController } from "@/modules/pm/controllers/task-extras.controller";
import { taskController } from "@/modules/pm/controllers/task.controller";
import { workLogController } from "@/modules/pm/controllers/worklog.controller";

export const taskRoutes = Router();

// --- TASK CRUD ---
taskRoutes.post(
  "/projects/:projectId/tasks",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_CREATE, extractContext),
  taskController.createTask,
);
taskRoutes.get(
  "/projects/:projectId/tasks",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_READ, extractContext),
  taskController.getTasks,
);
taskRoutes.get(
  "/tasks/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_READ, extractContext),
  taskController.getTask,
);
taskRoutes.patch(
  "/tasks/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  taskController.updateTask,
);
taskRoutes.delete(
  "/tasks/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_DELETE, extractContext),
  taskController.deleteTask,
);
taskRoutes.post(
  "/tasks/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_RESTORE, extractContext),
  taskController.restoreTask,
);
taskRoutes.delete(
  "/tasks/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_FORCE_DELETE, extractContext),
  taskController.forceDeleteTask,
);
taskRoutes.post(
  "/tasks/:taskId/attachments",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  upload.single("file"),
  taskController.uploadAttachment,
);
taskRoutes.post(
  "/tasks/:taskId/attachments/bulk-delete",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  taskController.bulkDeleteAttachments,
);
taskRoutes.delete(
  "/tasks/:taskId/attachments/:attachmentId",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  taskController.deleteAttachment,
);

// --- SPRINT CRUD ---
taskRoutes.post(
  "/projects/:projectId/sprints",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_UPDATE, extractContext),
  sprintController.createSprint,
);
taskRoutes.get(
  "/projects/:projectId/sprints",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_READ, extractContext),
  sprintController.getSprints,
);
taskRoutes.get(
  "/sprints/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_READ, extractContext),
  sprintController.getSprint,
);
taskRoutes.patch(
  "/sprints/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_UPDATE, extractContext),
  sprintController.updateSprint,
);
taskRoutes.delete(
  "/sprints/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_UPDATE, extractContext),
  sprintController.deleteSprint,
);
taskRoutes.post(
  "/sprints/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_UPDATE, extractContext),
  sprintController.restoreSprint,
);
taskRoutes.delete(
  "/sprints/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_UPDATE, extractContext),
  sprintController.forceDeleteSprint,
);

// --- TASK STATUS CRUD ---
taskRoutes.post(
  "/projects/:projectId/statuses",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_STATUS_CREATE, extractContext),
  taskExtrasController.createStatus,
);
taskRoutes.get(
  "/projects/:projectId/statuses",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_STATUS_READ, extractContext),
  taskExtrasController.getStatuses,
);
taskRoutes.patch(
  "/statuses/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_STATUS_UPDATE, extractContext),
  taskExtrasController.updateStatus,
);
taskRoutes.delete(
  "/statuses/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_STATUS_DELETE, extractContext),
  taskExtrasController.deleteStatus,
);
taskRoutes.post(
  "/statuses/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_STATUS_RESTORE, extractContext),
  taskExtrasController.restoreStatus,
);
taskRoutes.delete(
  "/statuses/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_STATUS_FORCE_DELETE, extractContext),
  taskExtrasController.forceDeleteStatus,
);

// --- SUBTASK CHECKLIST CRUD ---
taskRoutes.post(
  "/tasks/:taskId/subtasks",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  taskExtrasController.createSubtask,
);
taskRoutes.patch(
  "/subtasks/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  taskExtrasController.updateSubtask,
);
taskRoutes.delete(
  "/subtasks/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  taskExtrasController.deleteSubtask,
);

// --- COMMENTS CRUD ---
taskRoutes.post(
  "/tasks/:taskId/comments",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_COMMENT, extractContext),
  taskExtrasController.createComment,
);
taskRoutes.patch(
  "/comments/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_COMMENT, extractContext),
  taskExtrasController.updateComment,
);
taskRoutes.delete(
  "/comments/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_DELETE_OWN_COMMENT, extractContext),
  taskExtrasController.deleteComment,
);
taskRoutes.post(
  "/comments/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_COMMENT, extractContext),
  taskExtrasController.restoreComment,
);
taskRoutes.delete(
  "/comments/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_DELETE_ANY_COMMENT, extractContext),
  taskExtrasController.forceDeleteComment,
);
taskRoutes.get(
  "/comments/:commentId/reactions/:emoji/users",
  requireAuth,
  taskExtrasController.getReactionUsers,
);
taskRoutes.post(
  "/comments/:commentId/reactions",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_READ, extractContext),
  taskExtrasController.toggleCommentReaction,
);

// --- CUSTOM FIELDS CRUD ---
taskRoutes.post(
  "/projects/:projectId/custom-fields",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_CUSTOM_FIELD_CREATE, extractContext),
  taskExtrasController.createCustomField,
);
taskRoutes.get(
  "/projects/:projectId/custom-fields",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_CUSTOM_FIELD_READ, extractContext),
  taskExtrasController.getCustomFields,
);
taskRoutes.delete(
  "/custom-fields/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_CUSTOM_FIELD_DELETE, extractContext),
  taskExtrasController.deleteCustomField,
);
taskRoutes.post(
  "/custom-fields/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_CUSTOM_FIELD_RESTORE, extractContext),
  taskExtrasController.restoreCustomField,
);
taskRoutes.delete(
  "/custom-fields/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_CUSTOM_FIELD_FORCE_DELETE, extractContext),
  taskExtrasController.forceDeleteCustomField,
);

// --- IN-APP NOTIFICATIONS ---
taskRoutes.get(
  "/notifications",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_READ, extractContext),
  notificationController.getNotifications,
);
taskRoutes.patch(
  "/notifications/read-all",
  requireAuth,
  notificationController.markAllAsRead,
);
taskRoutes.patch(
  "/notifications/:id/read",
  requireAuth,
  notificationController.markAsRead,
);

// --- SLACK INTEGRATIONS ---
taskRoutes.post(
  "/projects/:projectId/slack-webhooks",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_WEBHOOK_CREATE, extractContext),
  slackWebhookController.createWebhook,
);
taskRoutes.get(
  "/projects/:projectId/slack-webhooks",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_WEBHOOK_READ, extractContext),
  slackWebhookController.getWebhooks,
);
taskRoutes.delete(
  "/slack-webhooks/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_WEBHOOK_DELETE, extractContext),
  slackWebhookController.deleteWebhook,
);

// --- TASK DEPENDENCIES ---
taskRoutes.get(
  "/tasks/:taskId/dependencies",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_READ, extractContext),
  dependencyController.getDependencies,
);
taskRoutes.post(
  "/tasks/:taskId/dependencies",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  dependencyController.createDependency,
);
taskRoutes.delete(
  "/dependencies/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  dependencyController.deleteDependency,
);

// --- EPIC CRUD ---
taskRoutes.post(
  "/projects/:projectId/epics",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_CREATE, extractContext),
  epicController.createEpic,
);
taskRoutes.get(
  "/projects/:projectId/epics",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_READ, extractContext),
  epicController.getEpics,
);
taskRoutes.get(
  "/epics/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_READ, extractContext),
  epicController.getEpic,
);
taskRoutes.patch(
  "/epics/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_UPDATE, extractContext),
  epicController.updateEpic,
);
taskRoutes.delete(
  "/epics/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_DELETE, extractContext),
  epicController.deleteEpic,
);
taskRoutes.post(
  "/epics/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_RESTORE, extractContext),
  epicController.restoreEpic,
);
taskRoutes.delete(
  "/epics/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_EPIC_FORCE_DELETE, extractContext),
  epicController.forceDeleteEpic,
);

// --- LABEL CRUD ---
taskRoutes.post(
  "/projects/:projectId/labels",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_LABEL_CREATE, extractContext),
  labelController.createLabel,
);
taskRoutes.get(
  "/projects/:projectId/labels",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_LABEL_READ, extractContext),
  labelController.getLabels,
);
taskRoutes.patch(
  "/labels/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_LABEL_UPDATE, extractContext),
  labelController.updateLabel,
);
taskRoutes.delete(
  "/labels/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_LABEL_DELETE, extractContext),
  labelController.deleteLabel,
);
taskRoutes.post(
  "/labels/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_LABEL_RESTORE, extractContext),
  labelController.restoreLabel,
);
taskRoutes.delete(
  "/labels/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_LABEL_FORCE_DELETE, extractContext),
  labelController.forceDeleteLabel,
);

// --- MILESTONE CRUD ---
taskRoutes.post(
  "/projects/:projectId/milestones",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_MILESTONE_CREATE, extractContext),
  milestoneController.createMilestone,
);
taskRoutes.get(
  "/projects/:projectId/milestones",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_MILESTONE_READ, extractContext),
  milestoneController.getMilestones,
);
taskRoutes.patch(
  "/milestones/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_MILESTONE_UPDATE, extractContext),
  milestoneController.updateMilestone,
);
taskRoutes.delete(
  "/milestones/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_MILESTONE_DELETE, extractContext),
  milestoneController.deleteMilestone,
);
taskRoutes.post(
  "/milestones/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_MILESTONE_RESTORE, extractContext),
  milestoneController.restoreMilestone,
);
taskRoutes.delete(
  "/milestones/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_MILESTONE_FORCE_DELETE, extractContext),
  milestoneController.forceDeleteMilestone,
);

// --- WORK LOGS CRUD ---
taskRoutes.post(
  "/tasks/:taskId/work-logs",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  workLogController.createWorkLog,
);
taskRoutes.get(
  "/tasks/:taskId/work-logs",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_READ, extractContext),
  workLogController.getTaskWorkLogs,
);
taskRoutes.get(
  "/projects/:projectId/work-logs",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_READ, extractContext),
  workLogController.getProjectWorkLogs,
);
taskRoutes.patch(
  "/work-logs/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  workLogController.updateWorkLog,
);
taskRoutes.delete(
  "/work-logs/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  workLogController.deleteWorkLog,
);

// --- CHECKLIST TEMPLATE CRUD ---
taskRoutes.get(
  "/checklist-templates",
  requireAuth,
  requirePermission(PERMISSIONS.PM_CHECKLIST_TEMPLATE_READ, extractContext),
  checklistTemplateController.getTemplates,
);
taskRoutes.post(
  "/checklist-templates",
  requireAuth,
  requirePermission(PERMISSIONS.PM_CHECKLIST_TEMPLATE_CREATE, extractContext),
  checklistTemplateController.createTemplate,
);
taskRoutes.patch(
  "/checklist-templates/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_CHECKLIST_TEMPLATE_UPDATE, extractContext),
  checklistTemplateController.updateTemplate,
);
taskRoutes.delete(
  "/checklist-templates/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_CHECKLIST_TEMPLATE_DELETE, extractContext),
  checklistTemplateController.deleteTemplate,
);
taskRoutes.post(
  "/tasks/:taskId/apply-checklist",
  requireAuth,
  requirePermission(PERMISSIONS.PM_TASK_UPDATE, extractContext),
  checklistTemplateController.applyTemplate,
);
