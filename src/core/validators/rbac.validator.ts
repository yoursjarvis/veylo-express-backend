import { z } from "zod";

export const createRoleSchema = z.object({
  name: z.string().min(2, "Role name must be at least 2 characters"),
  description: z.string().max(500).optional().nullable(),
  organizationId: z.string().uuid("Invalid organization ID"),
  permissionIds: z.array(z.string().uuid()).default([]),
  bypassPermissions: z.boolean().optional(),
});

export const updateRoleSchema = z.object({
  name: z.string().min(2, "Role name must be at least 2 characters").optional(),
  description: z.string().max(500).optional().nullable(),
  permissionIds: z.array(z.string().uuid()).optional(),
  bypassPermissions: z.boolean().optional(),
});

export const cloneRoleSchema = z.object({
  name: z.string().min(2, "Role name must be at least 2 characters"),
  organizationId: z.uuid("Invalid organization ID"),
});

export const assignRoleSchema = z.object({
  userId: z.uuid(),
  roleIds: z.array(z.uuid()),
  scopeType: z.enum(["SYSTEM", "ORGANIZATION", "DEPARTMENT", "PROJECT"]),
  scopeId: z.string().uuid(),
});

export const updateRoleHierarchySchema = z.object({
  roleIds: z.array(z.string().uuid()),
  organizationId: z.string().uuid(),
});

export const upsertUserOverridesSchema = z.object({
  userId: z.string().uuid(),
  organizationId: z.string().uuid(),
  scopeType: z.enum(["ORGANIZATION", "PROJECT"]).default("ORGANIZATION"),
  scopeId: z.string().uuid(),
  overrides: z.array(
    z.object({
      permissionId: z.string().uuid(),
      effect: z.enum(["ALLOW", "DENY"]),
    }),
  ),
});

export const updateOrgRbacPolicySchema = z.object({
  allowAssigneeTaskUpdate: z.boolean(),
});

export const updateUserModuleAccessSchema = z.object({
  hasPmAccess: z.boolean().optional(),
  hasHrmsAccess: z.boolean().optional(),
  hasHiringAccess: z.boolean().optional(),
});
