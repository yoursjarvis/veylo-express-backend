import { Router } from "express";

import { PERMISSIONS } from "@/core/constants/permissions";
import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { docController } from "@/modules/pm/controllers/doc.controller";

export const docRoutes = Router();

// PMProject docs list, search, recent, favorites
docRoutes.post(
  "/projects/:projectId/docs",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DOC_CREATE, extractContext),
  docController.createDoc,
);
docRoutes.get(
  "/projects/:projectId/docs",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DOC_VIEW, extractContext),
  docController.getProjectDocs,
);
docRoutes.get(
  "/projects/:projectId/docs/search",
  requireAuth,
  docController.searchDocs,
);
docRoutes.get(
  "/projects/:projectId/docs/recent",
  requireAuth,
  docController.getRecentDocs,
);
docRoutes.get(
  "/projects/:projectId/docs/favorites",
  requireAuth,
  docController.getFavorites,
);

// Single doc operations
docRoutes.get(
  "/docs/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DOC_VIEW, extractContext),
  docController.getDoc,
);
docRoutes.patch(
  "/docs/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DOC_EDIT, extractContext),
  docController.updateDoc,
);
docRoutes.delete(
  "/docs/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DOC_DELETE, extractContext),
  docController.deleteDoc,
);
docRoutes.post(
  "/docs/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PROJECT_DOC_RESTORE, extractContext),
  docController.restoreDoc,
);
docRoutes.post("/docs/:id/duplicate", requireAuth, docController.duplicateDoc);
docRoutes.post("/docs/:id/favorite", requireAuth, docController.toggleFavorite);
docRoutes.get(
  "/docs/:id/breadcrumbs",
  requireAuth,
  docController.getBreadcrumbs,
);
docRoutes.get("/docs/:id/activities", requireAuth, docController.getActivities);

// Document version history
docRoutes.get("/docs/:id/versions", requireAuth, docController.getVersions);
docRoutes.post(
  "/docs/:id/versions/:versionId/restore",
  requireAuth,
  docController.restoreVersion,
);

// Document comments
docRoutes.get("/docs/:id/comments", requireAuth, docController.getComments);
docRoutes.post("/docs/:id/comments", requireAuth, docController.createComment);
docRoutes.patch(
  "/comments/:commentId",
  requireAuth,
  docController.updateComment,
);
docRoutes.delete(
  "/comments/:commentId",
  requireAuth,
  docController.deleteComment,
);
docRoutes.post(
  "/comments/:commentId/reaction",
  requireAuth,
  docController.toggleReaction,
);

// Document sharing permissions
docRoutes.get(
  "/docs/:id/permissions",
  requireAuth,
  docController.getPermissions,
);
docRoutes.post(
  "/docs/:id/permissions",
  requireAuth,
  docController.updatePermission,
);
docRoutes.delete(
  "/docs/:id/permissions/:targetUserId",
  requireAuth,
  docController.deletePermission,
);
