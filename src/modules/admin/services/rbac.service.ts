import prisma from "@/lib/prisma";
import {
  DEFAULT_ROLES,
  rbacRepository,
} from "@/modules/admin/repositories/rbac.repository";
import { BadRequestException } from "@/utils/app-error";
import {
  getCachedEffectivePermissions,
  invalidateRolePermissionsCache,
  invalidateUserPermissionsCache,
  setCachedEffectivePermissions,
} from "@/utils/permissions-cache";

const PERMISSION_ALIASES: Record<string, string[]> = {
  "sprint:create": ["project:update", "project:create", "pm:project:update", "pm:project:create"],
  "sprint:update": ["project:update", "pm:project:update"],
  "sprint:read": ["project:read", "pm:project:read"],
  "sprint:delete": ["project:update", "project:delete", "pm:project:delete"],
  "sprint:restore": ["project:update", "project:restore", "pm:project:restore"],
  "sprint:force-delete": ["project:update", "project:force-delete", "pm:project:force-delete"],
  "project:update": ["sprint:update", "pm:project:update"],
  "project:read": ["sprint:read", "pm:project:read"],
  "project:create": ["pm:project:create"],
  "project:delete": ["pm:project:delete"],
  "project:restore": ["pm:project:restore"],
  "project:force-delete": ["pm:project:force-delete"],
};

export const rbacService = {
  async getPermissions() {
    return rbacRepository.getPermissions();
  },

  async getOrganizationRoles(organizationId: string, search?: string) {
    return rbacRepository.getRolesByOrganization(organizationId, search);
  },

  async createRole(
    data: {
      name: string;
      description?: string | null;
      organizationId: string;
      permissionIds: string[];
      bypassPermissions?: boolean;
    },
    userId: string,
  ) {
    const existingRoles = await rbacRepository.getRolesByOrganization(
      data.organizationId,
    );
    if (
      existingRoles.some(
        (r) => r.name.toLowerCase() === data.name.toLowerCase(),
      )
    ) {
      throw new BadRequestException(
        "A role with this name already exists in the organization.",
      );
    }

    if (data.bypassPermissions) {
      const isOwner = await rbacRepository.isOrganizationOwner(
        userId,
        data.organizationId,
      );
      if (!isOwner) {
        throw new BadRequestException(
          "Only the organization owner can grant bypass permissions.",
        );
      }
    }

    const role = await rbacRepository.createRole({
      name: data.name,
      description: data.description ?? null,
      organizationId: data.organizationId,
      bypassPermissions: data.bypassPermissions,
    });

    if (data.permissionIds.length > 0) {
      return rbacRepository.updateRole(role.id, {
        permissionIds: data.permissionIds,
      });
    }

    return role;
  },

  async updateRole(
    roleId: string,
    name?: string,
    permissionIds?: string[],
    bypassPermissions?: boolean,
    userId?: string,
    description?: string | null,
  ) {
    const existingRole = await rbacRepository.getRoleById(roleId);
    if (!existingRole) throw new BadRequestException("Role not found.");

    if (bypassPermissions !== undefined) {
      if (!userId) {
        throw new BadRequestException(
          "User ID is required to update bypass permissions.",
        );
      }
      if (existingRole.organizationId) {
        const isOwner = await rbacRepository.isOrganizationOwner(
          userId,
          existingRole.organizationId,
        );
        if (!isOwner) {
          throw new BadRequestException(
            "Only the organization owner can modify bypass permissions.",
          );
        }
      }
    }

    if (name && existingRole.name.toLowerCase() === "owner") {
      throw new BadRequestException("The owner role cannot be renamed.");
    }
    if (existingRole.isSystemDefault && name && name !== existingRole.name) {
      throw new BadRequestException(
        "System default roles cannot be renamed.",
      );
    }

    if (permissionIds !== undefined && userId && existingRole.organizationId) {
      const isOwner = await rbacRepository.isOrganizationOwner(
        userId,
        existingRole.organizationId,
      );
      if (!isOwner) {
        const userMaxLevel = await rbacRepository.getUserMaxLevel(
          userId,
          existingRole.organizationId,
        );
        if (userMaxLevel <= existingRole.level) {
          throw new BadRequestException(
            "You cannot modify permissions of a role that is equal to or higher than your highest role level.",
          );
        }
      }
    }

    const updatedRole = await rbacRepository.updateRole(roleId, {
      name,
      description,
      permissionIds,
      bypassPermissions,
    });

    // Invalidate cache for users with this role since its permissions/properties changed
    await invalidateRolePermissionsCache(roleId);

    return updatedRole;
  },

  async cloneRole(
    sourceRoleId: string,
    newName: string,
    organizationId: string,
    userId: string,
  ) {
    const source = await prisma.role.findUnique({
      where: { id: sourceRoleId },
      include: { permissions: true },
    });
    if (!source) {
      throw new BadRequestException("Source role not found.");
    }
    if (source.organizationId && source.organizationId !== organizationId) {
      throw new BadRequestException("Cannot clone a role from another organization.");
    }

    return this.createRole(
      {
        name: newName,
        description: source.description,
        organizationId,
        permissionIds: source.permissions.map((p) => p.permissionId),
        bypassPermissions: false,
      },
      userId,
    );
  },

  async resetRoleToDefault(roleId: string, userId: string) {
    const role = await rbacRepository.getRoleById(roleId);
    if (!role) {
      throw new BadRequestException("Role not found.");
    }
    if (!role.isSystemDefault) {
      throw new BadRequestException("Only system default roles can be reset.");
    }
    if (role.name.toLowerCase() === "owner") {
      throw new BadRequestException("The owner role cannot be modified.");
    }
    const defaultDef = DEFAULT_ROLES.find(
      (d) => d.name.toLowerCase() === role.name.toLowerCase(),
    );
    if (!defaultDef) {
      throw new BadRequestException("No default template found for this role.");
    }

    if (role.organizationId) {
      const isOwner = await rbacRepository.isOrganizationOwner(
        userId,
        role.organizationId,
      );
      if (!isOwner) {
        const userMaxLevel = await rbacRepository.getUserMaxLevel(
          userId,
          role.organizationId,
        );
        if (userMaxLevel <= role.level) {
          throw new BadRequestException(
            "You cannot reset a role that is equal to or higher than your highest role level.",
          );
        }
      }
    }

    const perms = await prisma.permission.findMany({
      where: {
        deletedAt: null,
        OR: defaultDef.permissions.map((p) => {
          const [resource, action] = p.split(":");
          return { resource, action };
        }),
      },
      select: { id: true },
    });

    const updated = await rbacRepository.updateRole(roleId, {
      permissionIds: perms.map((p) => p.id),
      bypassPermissions: false,
    });
    await invalidateRolePermissionsCache(roleId);
    return updated;
  },

  async deleteRole(roleId: string) {
    const role = await rbacRepository.getRoleById(roleId);
    if (!role) {
      throw new BadRequestException("Role not found.");
    }
    if (role.isSystemDefault) {
      throw new BadRequestException("System default roles cannot be deleted.");
    }

    // Find all users who have this role and invalidate their cache BEFORE deleting the role
    await invalidateRolePermissionsCache(roleId);

    return rbacRepository.deleteRole(roleId);
  },

  async updateRoleHierarchy(
    roleIds: string[],
    organizationId: string,
    userId: string,
  ) {
    const isOwner = await rbacRepository.isOrganizationOwner(
      userId,
      organizationId,
    );
    const userMaxLevel = isOwner
      ? Infinity
      : await rbacRepository.getUserMaxLevel(userId, organizationId);

    const roles = await prisma.role.findMany({
      where: { id: { in: roleIds }, organizationId },
    });

    for (const role of roles) {
      if (role.level >= userMaxLevel) {
        throw new BadRequestException(
          "You cannot reorder roles that are equal to or higher than your highest role level.",
        );
      }
    }

    // Actually, in reordering, if they provide ALL roles, we might reject because they include higher roles.
    // Wait, the frontend will pass only the roles they can reorder? Or all roles?
    // If the frontend passes all roles, we should only update the ones below their level.
    // For now, if they try to touch ANY role >= userMaxLevel, we block. We'll ensure the UI only allows them to sort a sub-list.
    // Or we just skip the roles they can't touch.
    // Let's keep the throw for security.

    await rbacRepository.updateRoleHierarchy(roleIds, organizationId);

    // Invalidate cache for all affected users... Actually, level changes don't affect cached permissions (which are just strings).
    // So no cache invalidation is needed for hierarchy.
  },

  async assignRole(
    data: {
      userId: string;
      roleIds: string[];
      scopeType:
        | "SYSTEM"
        | "ORGANIZATION"
        | "DEPARTMENT"
        | "PROJECT";
      scopeId: string;
    },
    actorUserId?: string,
  ) {
    if (actorUserId && data.roleIds.length > 0) {
      let orgId = data.scopeId;
      if (data.scopeType === "PROJECT") {
        const proj = await prisma.pMProject.findUnique({
          where: { id: data.scopeId },
          select: { organizationId: true },
        });
        if (!proj) throw new BadRequestException("Project not found.");
        orgId = proj.organizationId;
      }

      const { valid, roles } = await rbacRepository.validateRolesForAssignment(
        data.roleIds,
        orgId,
      );
      if (!valid) {
        throw new BadRequestException(
          "One or more roles do not belong to this organization.",
        );
      }

      const isOwner = await rbacRepository.isOrganizationOwner(
        actorUserId,
        orgId,
      );
      if (!isOwner) {
        if (roles.some((r) => r.bypassPermissions || r.name.toLowerCase() === "owner")) {
          throw new BadRequestException(
            "Only the organization owner can assign owner or bypass roles.",
          );
        }
        const actorMaxLevel = await rbacRepository.getUserMaxLevel(
          actorUserId,
          orgId,
        );
        const maxAssignedLevel = Math.max(...roles.map((r) => r.level));
        if (actorMaxLevel <= maxAssignedLevel) {
          throw new BadRequestException(
            "You cannot assign roles equal to or higher than your own role level.",
          );
        }
      }
    }

    const result = await rbacRepository.assignRolesToUser(data);
    await invalidateUserPermissionsCache(data.userId);
    return result;
  },

  async removeRole(data: {
    userId: string;
    roleIds: string[];
    scopeType:
      | "SYSTEM"
      | "ORGANIZATION"
      | "DEPARTMENT"
      | "PROJECT";
    scopeId: string;
  }) {
    const result = await rbacRepository.removeRolesFromUser(data);
    await invalidateUserPermissionsCache(data.userId);
    return result;
  },

  async getUserOverrides(
    userId: string,
    organizationId: string,
    scopeType?: string,
    scopeId?: string,
  ) {
    return rbacRepository.listUserPermissionOverrides(
      userId,
      organizationId,
      scopeType,
      scopeId,
    );
  },

  async upsertUserOverrides(data: {
    userId: string;
    organizationId: string;
    scopeType: "ORGANIZATION" | "PROJECT";
    scopeId: string;
    overrides: { permissionId: string; effect: "ALLOW" | "DENY" }[];
  }) {
    const result = await rbacRepository.upsertUserPermissionOverrides(data);
    await invalidateUserPermissionsCache(data.userId);
    return result;
  },

  async getOrgRbacPolicy(organizationId: string) {
    return rbacRepository.getOrganizationRbacPolicy(organizationId);
  },

  async updateOrgRbacPolicy(
    organizationId: string,
    allowAssigneeTaskUpdate: boolean,
  ) {
    return rbacRepository.updateOrganizationRbacPolicy(
      organizationId,
      allowAssigneeTaskUpdate,
    );
  },

  async getUserAssignments(
    userId: string,
    scopeType?: string,
    scopeId?: string,
  ) {
    return rbacRepository.getUserAssignments(userId, scopeType, scopeId);
  },

  async getUserPermissionsInScopes(
    userId: string,
    scopes: { type: string; id: string }[],
  ): Promise<string[]> {
    if (scopes.length === 0) return [];

    const assignments =
      (await prisma.userRoleAssignment?.findMany({
        where: {
          userId,
          OR: scopes.map((s) => ({
            scopeType: s.type,
            scopeId: s.id,
          })),
          role: {
            deletedAt: null,
          },
        },
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      })) || [];

    const permissions = new Set<string>();
    assignments.forEach((assignment) => {
      assignment.role.permissions.forEach((rp) => {
        if (rp.permission && rp.permission.deletedAt === null) {
          permissions.add(`${rp.permission.resource}:${rp.permission.action}`);
        }
      });
    });

    return Array.from(permissions);
  },

  async checkPermission(
    userId: string,
    scopeType: string,
    scopeId: string,
    requiredPermission: string,
  ): Promise<boolean> {
    const permissions = await rbacRepository.getUserPermissionsInScope(
      userId,
      scopeType,
      scopeId,
    );
    return permissions.includes(requiredPermission);
  },

  async authorize(
    userId: string,
    requiredPermission: string,
    context: {
      organizationId?: string;
      projectId?: string;
      taskId?: string;
      sprintId?: string;
      epicId?: string;
      milestoneId?: string;
      statusId?: string;
      labelId?: string;
      customFieldId?: string;
      docId?: string;
      portfolioId?: string;
      objectiveId?: string;
      workLogId?: string;
      commentId?: string;
      [key: string]: unknown;
    },
  ): Promise<boolean> {
    const { isCreator, scopes, resolvedTaskId, resolvedOrgId } =
      await resolveContextAndCreator(userId, context);

    // 1. Organization Creator / Owner Override: bypass all checks
    if (isCreator) {
      return true;
    }

    if (scopes.length === 0) {
      return false;
    }

    const scopeKey = scopes
      .map((s) => `${s.type}:${s.id}`)
      .sort()
      .join("|");

    let cached = await getCachedEffectivePermissions(userId, scopeKey);
    if (!cached) {
      const [hasBypass, rolePermissions, overrides] = await Promise.all([
        rbacRepository.hasBypassRole(userId, scopes),
        this.getUserPermissionsInScopes(userId, scopes),
        rbacRepository.getUserPermissionOverrides
          ? rbacRepository.getUserPermissionOverrides(userId, scopes)
          : Promise.resolve([]),
      ]);

      const deniedPermissions: string[] = [];
      const allowedPermissions: string[] = [];
      for (const ov of overrides || []) {
        if (!ov.permission) continue;
        const code = `${ov.permission.resource}:${ov.permission.action}`;
        if (ov.effect === "DENY") deniedPermissions.push(code);
        else allowedPermissions.push(code);
      }

      cached = {
        permissions: rolePermissions,
        deniedPermissions,
        allowedPermissions,
        isBypass: hasBypass,
        isCreator: false,
      };
      await setCachedEffectivePermissions(userId, scopeKey, cached);
    }

    // Normalize optional domain prefix (e.g. "pm:task:update" -> "task:update")
    // so routes can use namespaced PERMISSIONS.* constants while DB rows remain
    // stored as (resource, action).
    const normalizedPermission = requiredPermission.replace(
      /^(admin|pm|hrms|hiring):/,
      "",
    );
    const candidatePermissions = Array.from(
      new Set([requiredPermission, normalizedPermission]),
    );

    // 2. Explicit user-level DENY override takes highest precedence (except Org Owner)
    if (
      candidatePermissions.some((perm) =>
        cached!.deniedPermissions.includes(perm),
      )
    ) {
      return false;
    }

    // 3. Explicit user-level ALLOW override
    if (
      candidatePermissions.some((perm) =>
        cached!.allowedPermissions.includes(perm),
      )
    ) {
      return true;
    }

    // 4. Relationship-based override for Tasks (configurable per org)
    if (resolvedTaskId && normalizedPermission.startsWith("task:")) {
      const policy =
        resolvedOrgId && rbacRepository.getOrganizationRbacPolicy
          ? await rbacRepository.getOrganizationRbacPolicy(resolvedOrgId)
          : { allowAssigneeTaskUpdate: true };

      if (policy.allowAssigneeTaskUpdate) {
        const taskRepository = (
          await import("@/modules/pm/repositories/task.repository")
        ).taskRepository;
        const task = await taskRepository.findTaskDetails(resolvedTaskId);
        if (
          task &&
          (task.creatorId === userId ||
            task.assigneeId === userId ||
            task.reporterId === userId)
        ) {
          const allowedTaskActions = ["read", "update", "comment"];
          const action = normalizedPermission.split(":")[1];
          if (allowedTaskActions.includes(action)) {
            return true;
          }
        }
      }
    }

    // 5. Bypass Role Check
    if (cached.isBypass) {
      return true;
    }

    // 6. Union of all permissions in active scopes
    if (
      candidatePermissions.some((perm) => cached!.permissions.includes(perm))
    ) {
      return true;
    }

    const aliases = Array.from(
      new Set([
        ...(PERMISSION_ALIASES[requiredPermission] || []),
        ...(PERMISSION_ALIASES[normalizedPermission] || []),
      ]),
    );
    return aliases.some(
      (alias) =>
        !cached!.deniedPermissions.includes(alias) &&
        (cached!.allowedPermissions.includes(alias) ||
          cached!.permissions.includes(alias)),
    );
  },

  async getPermissionsForContext(
    userId: string,
    context: {
      organizationId?: string;
      projectId?: string;
      taskId?: string;
      sprintId?: string;
      epicId?: string;
      milestoneId?: string;
      statusId?: string;
      labelId?: string;
      customFieldId?: string;
      docId?: string;
      portfolioId?: string;
      objectiveId?: string;
      workLogId?: string;
      commentId?: string;
      [key: string]: unknown;
    },
  ): Promise<string[]> {
    const { isCreator, scopes, resolvedTaskId, resolvedOrgId } =
      await resolveContextAndCreator(userId, context);

    if (isCreator) {
      return ["*", "*owner"];
    }

    const [hasBypass, isOwner, perms, overrides] = await Promise.all([
      rbacRepository.hasBypassRole(userId, scopes),
      resolvedOrgId
        ? rbacRepository.isOrganizationOwner(userId, resolvedOrgId)
        : Promise.resolve(false),
      this.getUserPermissionsInScopes(userId, scopes),
      rbacRepository.getUserPermissionOverrides
        ? rbacRepository.getUserPermissionOverrides(userId, scopes)
        : Promise.resolve([]),
    ]);

    const denied = new Set<string>();
    const allowed = new Set<string>();
    for (const ov of overrides || []) {
      if (!ov.permission) continue;
      const code = `${ov.permission.resource}:${ov.permission.action}`;
      if (ov.effect === "DENY") denied.add(code);
      else allowed.add(code);
    }

    if (hasBypass && denied.size === 0) {
      return isOwner ? ["*", "*owner"] : ["*"];
    }

    const allPermissions = new Set<string>();
    if (isOwner) {
      allPermissions.add("*owner");
    }

    if (hasBypass) {
      allPermissions.add("*");
    }

    perms.forEach((p) => {
      if (!denied.has(p)) allPermissions.add(p);
    });
    allowed.forEach((p) => {
      if (!denied.has(p)) allPermissions.add(p);
    });

    if (resolvedTaskId) {
      const policy =
        resolvedOrgId && rbacRepository.getOrganizationRbacPolicy
          ? await rbacRepository.getOrganizationRbacPolicy(resolvedOrgId)
          : { allowAssigneeTaskUpdate: true };

      if (policy.allowAssigneeTaskUpdate) {
        const taskRepository = (
          await import("@/modules/pm/repositories/task.repository")
        ).taskRepository;
        const task = await taskRepository.findTaskDetails(resolvedTaskId);
        if (
          task &&
          (task.creatorId === userId ||
            task.assigneeId === userId ||
            task.reporterId === userId)
        ) {
          ["task:read", "task:update", "task:comment"].forEach((p) => {
            if (!denied.has(p)) allPermissions.add(p);
          });
        }
      }
    }

    // Expand alias-implied permissions so frontend hasPermission() matches backend authorize()
    for (const [targetPerm, impliedBy] of Object.entries(PERMISSION_ALIASES)) {
      if (
        !denied.has(targetPerm) &&
        impliedBy.some((src) => !denied.has(src) && allPermissions.has(src))
      ) {
        allPermissions.add(targetPerm);
      }
    }

    return Array.from(allPermissions);
  },

  async getUserModuleAccess(userId: string, organizationId: string) {
    const member = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: { userId, organizationId },
      },
      select: {
        hasPmAccess: true,
        hasHrmsAccess: true,
        hasHiringAccess: true,
        organization: {
          select: {
            isPmEnabled: true,
            isHrmsEnabled: true,
            isHiringEnabled: true,
          },
        },
      },
    });
    if (!member) {
      throw new BadRequestException("User is not a member of this organization.");
    }
    return {
      hasPmAccess: member.hasPmAccess,
      hasHrmsAccess: member.hasHrmsAccess,
      hasHiringAccess: member.hasHiringAccess,
      orgModules: member.organization,
    };
  },

  async updateUserModuleAccess(
    userId: string,
    organizationId: string,
    data: {
      hasPmAccess?: boolean;
      hasHrmsAccess?: boolean;
      hasHiringAccess?: boolean;
    },
  ) {
    const updated = await prisma.userOrganization.update({
      where: {
        userId_organizationId: { userId, organizationId },
      },
      data: {
        ...(data.hasPmAccess !== undefined && { hasPmAccess: data.hasPmAccess }),
        ...(data.hasHrmsAccess !== undefined && {
          hasHrmsAccess: data.hasHrmsAccess,
        }),
        ...(data.hasHiringAccess !== undefined && {
          hasHiringAccess: data.hasHiringAccess,
        }),
      },
      select: {
        hasPmAccess: true,
        hasHrmsAccess: true,
        hasHiringAccess: true,
      },
    });
    await invalidateUserPermissionsCache(userId);
    return updated;
  },

  async getEffectivePermissionsBreakdown(
    userId: string,
    organizationId: string,
    projectId?: string,
  ) {
    const isOwner = await rbacRepository.isOrganizationOwner(
      userId,
      organizationId,
    );
    const scopes: Array<{ type: string; id: string }> = [
      { type: "ORGANIZATION", id: organizationId },
      { type: "SYSTEM", id: "00000000-0000-0000-0000-000000000000" },
    ];
    if (projectId) {
      scopes.push({ type: "PROJECT", id: projectId });
    }

    const [assignments, overrides, allSystemPermissions] = await Promise.all([
      prisma.userRoleAssignment.findMany({
        where: {
          userId,
          OR: scopes.map((s) => ({ scopeType: s.type, scopeId: s.id })),
          role: { deletedAt: null },
        },
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      }),
      rbacRepository.getUserPermissionOverrides(userId, scopes),
      rbacRepository.getPermissions(),
    ]);

    const rolePermSources = new Map<string, string[]>();
    let hasBypassRole = false;
    for (const a of assignments) {
      if (a.role.bypassPermissions || a.role.name.toLowerCase() === "owner") {
        hasBypassRole = true;
      }
      for (const rp of a.role.permissions) {
        if (!rp.permission || rp.permission.deletedAt !== null) continue;
        const code = `${rp.permission.resource}:${rp.permission.action}`;
        const sources = rolePermSources.get(code) || [];
        const label = `${a.role.name} (${a.scopeType.toLowerCase()})`;
        if (!sources.includes(label)) sources.push(label);
        rolePermSources.set(code, sources);
      }
    }

    const overrideMap = new Map<string, "ALLOW" | "DENY">();
    for (const ov of overrides) {
      if (!ov.permission) continue;
      const code = `${ov.permission.resource}:${ov.permission.action}`;
      // Project override takes precedence or DENY takes precedence
      const prev = overrideMap.get(code);
      if (prev !== "DENY") {
        overrideMap.set(code, ov.effect);
      }
    }

    return {
      isOwner,
      hasBypassRole,
      permissions: allSystemPermissions.map((p) => {
        const code = `${p.resource}:${p.action}`;
        const sources = rolePermSources.get(code) || [];
        const override = overrideMap.get(code) || null;
        let effective = false;
        if (isOwner) {
          effective = true;
        } else if (override === "DENY") {
          effective = false;
        } else if (override === "ALLOW" || hasBypassRole || sources.length > 0) {
          effective = true;
        }
        return {
          permissionId: p.id,
          code,
          module: p.module,
          resource: p.resource,
          action: p.action,
          description: p.description,
          effective,
          sources,
          override,
        };
      }),
    };
  },
};

async function resolveContextAndCreator(
  userId: string,
  context: {
    organizationId?: string;
    projectId?: string;
    taskId?: string;
    sprintId?: string;
    epicId?: string;
    milestoneId?: string;
    statusId?: string;
    labelId?: string;
    customFieldId?: string;
    docId?: string;
    portfolioId?: string;
    objectiveId?: string;
    workLogId?: string;
    commentId?: string;
    [key: string]: unknown;
  },
) {
  let resolvedOrgId = context.organizationId;
  let resolvedProjectId = context.projectId;
  let resolvedTaskId = context.taskId;

  // 1. Resolve hierarchy upwards from specific child entities
  if (!resolvedTaskId && context.commentId) {
    const comment = await prisma.comment?.findUnique({
      where: { id: context.commentId },
      select: { taskId: true, organizationId: true },
    });
    if (comment) {
      resolvedTaskId = comment.taskId;
      if (!resolvedOrgId) resolvedOrgId = comment.organizationId;
    }
  }

  if (!resolvedTaskId && context.workLogId) {
    const workLog = await prisma.workLog?.findUnique({
      where: { id: context.workLogId },
      select: { taskId: true, organizationId: true },
    });
    if (workLog) {
      resolvedTaskId = workLog.taskId;
      if (!resolvedOrgId) resolvedOrgId = workLog.organizationId;
    }
  }

  if (resolvedTaskId) {
    const task = await prisma.pMTask?.findUnique({
      where: { id: resolvedTaskId },
      select: { projectId: true, organizationId: true },
    });
    if (task) {
      resolvedProjectId = task.projectId;
      if (!resolvedOrgId) resolvedOrgId = task.organizationId;
    }
  }

  if (!resolvedProjectId) {
    const projectEntityResolvers: Array<{
      key: keyof typeof context;
      find: (id: string) => Promise<{ projectId?: string | null; organizationId?: string | null } | null | undefined>;
    }> = [
      { key: "sprintId", find: (id) => prisma.pMSprint?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "epicId", find: (id) => prisma.epic?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "milestoneId", find: (id) => prisma.milestone?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "statusId", find: (id) => prisma.taskStatus?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "labelId", find: (id) => prisma.label?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "customFieldId", find: (id) => prisma.customFieldDefinition?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "docId", find: (id) => prisma.projectDoc?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "objectiveId", find: (id) => prisma.objective?.findUnique({ where: { id }, select: { projectId: true, organizationId: true } }) },
      { key: "portfolioId", find: (id) => prisma.portfolio?.findUnique({ where: { id }, select: { organizationId: true } }) },
    ];

    for (const resolver of projectEntityResolvers) {
      const entityId = context[resolver.key];
      if (typeof entityId === "string" && entityId) {
        const entity = await resolver.find(entityId);
        if (entity) {
          if (entity.projectId) resolvedProjectId = entity.projectId;
          if (!resolvedOrgId && entity.organizationId) {
            resolvedOrgId = entity.organizationId;
          }
        }
        break;
      }
    }
  }

  // 2. Resolve hierarchy upwards from projectId
  if (resolvedProjectId) {
    const project = await prisma.pMProject?.findUnique({
      where: { id: resolvedProjectId },
      select: { organizationId: true },
    });
    if (project) {
      resolvedOrgId = project.organizationId;
    }
  }

  // 3. Check if the user is the creator / owner of the resolved organization
  let isCreator = false;
  if (resolvedOrgId) {
    let org = await prisma.organization?.findUnique?.({
      where: { id: resolvedOrgId },
      select: { ownerId: true },
    }).catch(() => null);

    if (!org) {
      const found = await prisma.organization?.findFirst?.({
        where: {
          deletedAt: null,
          slug: resolvedOrgId,
        },
        select: { id: true, ownerId: true },
      }).catch(() => null);
      if (found) {
        resolvedOrgId = found.id;
        org = { ownerId: found.ownerId };
      }
    }

    if (org && org.ownerId === userId) {
      isCreator = true;
    } else {
      isCreator = await rbacRepository.isOrganizationOwner(userId, resolvedOrgId);
    }
  }

  // 4. Gather all active scopes
  const scopes: Array<{ type: string; id: string }> = [];
  if (resolvedOrgId) scopes.push({ type: "ORGANIZATION", id: resolvedOrgId });
  if (resolvedProjectId)
    scopes.push({ type: "PROJECT", id: resolvedProjectId });

  // Add SYSTEM scope check
  scopes.push({
    type: "SYSTEM",
    id: "00000000-0000-0000-0000-000000000000",
  });

  return {
    isCreator,
    scopes,
    resolvedOrgId,
    resolvedProjectId,
    resolvedTaskId,
  };
}
