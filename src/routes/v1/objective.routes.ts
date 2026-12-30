import { Router } from "express";

import { PERMISSIONS } from "@/core/constants/permissions";
import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { objectiveController } from "@/modules/pm/controllers/objective.controller";

export const objectiveRoutes = Router();

objectiveRoutes.get(
  "/organizations/:organizationId/objectives",
  requireAuth,
  requirePermission(PERMISSIONS.PM_GOAL_OKRS_READ, extractContext),
  objectiveController.getObjectives,
);
objectiveRoutes.post(
  "/objectives",
  requireAuth,
  requirePermission(PERMISSIONS.PM_GOAL_OKRS_CREATE, extractContext),
  objectiveController.createObjective,
);
objectiveRoutes.delete(
  "/objectives/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_GOAL_OKRS_DELETE, extractContext),
  objectiveController.deleteObjective,
);
objectiveRoutes.post(
  "/objectives/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_GOAL_OKRS_RESTORE, extractContext),
  objectiveController.restoreObjective,
);
objectiveRoutes.delete(
  "/objectives/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_GOAL_OKRS_FORCE_DELETE, extractContext),
  objectiveController.forceDeleteObjective,
);
objectiveRoutes.put(
  "/objectives/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_GOAL_OKRS_UPDATE, extractContext),
  objectiveController.updateObjective,
);
