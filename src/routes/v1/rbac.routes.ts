import { Router } from "express";

import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { rbacController } from "@/modules/admin/controllers/rbac.controller";

const rbacRoutes = Router();

// Retrieve all system permissions
rbacRoutes.get(
  "/permissions",
  requirePermission("role:read", extractContext),
  rbacController.getPermissions,
);

// Retrieve current user permissions for a context
rbacRoutes.get("/permissions/me", rbacController.getMyPermissions);

// Roles management (Org level)
rbacRoutes.get(
  "/organizations/:orgId/roles",
  rbacController.getOrganizationRoles,
);
rbacRoutes.post(
  "/roles",
  requirePermission("role:create", extractContext),
  rbacController.createRole,
);
rbacRoutes.put("/roles/hierarchy", rbacController.updateRoleHierarchy);
rbacRoutes.put("/roles/:roleId", rbacController.updateRolePermissions);
rbacRoutes.post("/roles/:roleId/clone", rbacController.cloneRole);
rbacRoutes.post("/roles/:roleId/reset", rbacController.resetRoleToDefault);
rbacRoutes.delete("/roles/:roleId", rbacController.deleteRole);

// Role assignments
rbacRoutes.post("/assignments", rbacController.assignRole);
rbacRoutes.delete("/assignments", rbacController.removeRoleAssignment);
rbacRoutes.get("/assignments", rbacController.getUserAssignments);

// User permission overrides & effective permissions
rbacRoutes.get("/overrides", rbacController.getUserOverrides);
rbacRoutes.put("/overrides", rbacController.upsertUserOverrides);
rbacRoutes.get(
  "/effective-permissions",
  rbacController.getEffectivePermissionsBreakdown,
);

// Org RBAC policy settings
rbacRoutes.get("/organizations/:orgId/policy", rbacController.getOrgRbacPolicy);
rbacRoutes.put(
  "/organizations/:orgId/policy",
  rbacController.updateOrgRbacPolicy,
);

// Member module access (PM, HRMS, Hiring)
rbacRoutes.get(
  "/organizations/:orgId/members/:userId/access",
  rbacController.getUserModuleAccess,
);
rbacRoutes.put(
  "/organizations/:orgId/members/:userId/access",
  rbacController.updateUserModuleAccess,
);

export { rbacRoutes };
