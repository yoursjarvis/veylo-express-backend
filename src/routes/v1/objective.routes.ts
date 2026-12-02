import { Router } from "express";

import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { objectiveController } from "@/modules/pm/controllers/objective.controller";

export const objectiveRoutes = Router();

objectiveRoutes.get(
  "/organizations/:organizationId/objectives",
  requireAuth,
  requirePermission("goal-okrs:read", extractContext),
  objectiveController.getObjectives,
);
objectiveRoutes.post(
  "/objectives",
  requireAuth,
  requirePermission("goal-okrs:create", extractContext),
  objectiveController.createObjective,
);
objectiveRoutes.delete(
  "/objectives/:id",
  requireAuth,
  requirePermission("goal-okrs:delete", extractContext),
  objectiveController.deleteObjective,
);
objectiveRoutes.post(
  "/objectives/:id/restore",
  requireAuth,
  requirePermission("goal-okrs:restore", extractContext),
  objectiveController.restoreObjective,
);
objectiveRoutes.delete(
  "/objectives/:id/force",
  requireAuth,
  requirePermission("goal-okrs:force-delete", extractContext),
  objectiveController.forceDeleteObjective,
);
objectiveRoutes.put(
  "/objectives/:id",
  requireAuth,
  requirePermission("goal-okrs:update", extractContext),
  objectiveController.updateObjective,
);
