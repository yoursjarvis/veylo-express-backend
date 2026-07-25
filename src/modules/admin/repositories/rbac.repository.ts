import { Prisma } from "@prisma/client";

import prisma from "@/lib/prisma";

export const DEFAULT_ROLES = [
  {
    name: "owner",
    permissions: [
      "workspace:read",
      "workspace:create",
      "workspace:update",
      "workspace:delete",
      "workspace:restore",
      "workspace:force-delete",
      "workspace:invite-members",
      "workspace:remove-members",
      "project:read",
      "project:create",
      "project:update",
      "project:delete",
      "project:restore",
      "project:force-delete",
      "project-member:read",
      "project-member:invite-member",
      "project-member:remove-member",
      "project-vault:read",
      "project-vault:create",
      "project-vault:update",
      "project-vault:delete",
      "project-vault:restore",
      "project-vault:force-delete",
      "project-custom-field:read",
      "project-custom-field:create",
      "project-custom-field:update",
      "project-custom-field:delete",
      "project-custom-field:restore",
      "project-custom-field:force-delete",
      "project-status:read",
      "project-status:create",
      "project-status:update",
      "project-status:delete",
      "project-status:restore",
      "project-status:force-delete",
      "project-label:read",
      "project-label:update",
      "project-label:create",
      "project-label:delete",
      "project-label:restore",
      "project-label:force-delete",
      "project-webhook:read",
      "project-webhook:create",
      "project-webhook:update",
      "project-webhook:delete",
      "project-webhook:restore",
      "project-webhook:force-delete",
      "project-automation:read",
      "project-automation:create",
      "project-automation:update",
      "project-automation:delete",
      "project-automation:restore",
      "project-automation:force-delete",
      "project-epic:read",
      "project-epic:create",
      "project-epic:update",
      "project-epic:delete",
      "project-epic:restore",
      "project-epic:force-delete",
      "project-milestone:read",
      "project-milestone:create",
      "project-milestone:update",
      "project-milestone:delete",
      "project-milestone:restore",
      "project-milestone:force-delete",
      "task:read",
      "task:create",
      "task:update",
      "task:delete",
      "task:restore",
      "task:force-delete",
      "task:comment",
      "task:delete-own-comment",
      "task:delete-any-comment",
      "member:read",
      "member:invite",
      "member:update",
      "member:ban",
      "member:unban",
      "member:change-password",
      "goal-okrs:read",
      "goal-okrs:create",
      "goal-okrs:update",
      "goal-okrs:delete",
      "goal-okrs:restore",
      "goal-okrs:force-delete",
      "organization:read",
      "organization:update",
      "organization:delete",
      "invitation:read",
      "invitation:create",
      "invitation:cancel",
      "checklist-template:read",
      "checklist-template:create",
      "checklist-template:update",
      "checklist-template:delete",
      "role:read",
      "role:create",
      "role:update",
      "role:delete",
      "role:assign",
      "role:attach-permission",
      "role:detach-permission",
      "role:update-hierarchy",
      "project-doc:view",
      "project-doc:create",
      "project-doc:edit",
      "project-doc:delete",
      "project-doc:comment",
      "project-doc:share",
      "project-doc:manage-permissions",
      "project-doc:restore",
      "project-doc:version-history",
    ],
  },
  {
    name: "admin",
    permissions: [
      "workspace:read",
      "workspace:create",
      "workspace:update",
      "workspace:delete",
      "workspace:restore",
      "workspace:force-delete",
      "workspace:invite-members",
      "workspace:remove-members",
      "project:read",
      "project:create",
      "project:update",
      "project:delete",
      "project:restore",
      "project:force-delete",
      "project-member:read",
      "project-member:invite-member",
      "project-member:remove-member",
      "project-vault:read",
      "project-vault:create",
      "project-vault:update",
      "project-vault:delete",
      "project-vault:restore",
      "project-vault:force-delete",
      "project-custom-field:read",
      "project-custom-field:create",
      "project-custom-field:update",
      "project-custom-field:delete",
      "project-custom-field:restore",
      "project-custom-field:force-delete",
      "project-status:read",
      "project-status:create",
      "project-status:update",
      "project-status:delete",
      "project-status:restore",
      "project-status:force-delete",
      "project-label:read",
      "project-label:update",
      "project-label:create",
      "project-label:delete",
      "project-label:restore",
      "project-label:force-delete",
      "project-webhook:read",
      "project-webhook:create",
      "project-webhook:update",
      "project-webhook:delete",
      "project-webhook:restore",
      "project-webhook:force-delete",
      "project-automation:read",
      "project-automation:create",
      "project-automation:update",
      "project-automation:delete",
      "project-automation:restore",
      "project-automation:force-delete",
      "project-epic:read",
      "project-epic:create",
      "project-epic:update",
      "project-epic:delete",
      "project-epic:restore",
      "project-epic:force-delete",
      "project-milestone:read",
      "project-milestone:create",
      "project-milestone:update",
      "project-milestone:delete",
      "project-milestone:restore",
      "project-milestone:force-delete",
      "task:read",
      "task:create",
      "task:update",
      "task:delete",
      "task:restore",
      "task:force-delete",
      "task:comment",
      "task:delete-own-comment",
      "task:delete-any-comment",
      "member:read",
      "member:invite",
      "member:update",
      "member:ban",
      "member:unban",
      "member:change-password",
      "goal-okrs:read",
      "goal-okrs:create",
      "goal-okrs:update",
      "goal-okrs:delete",
      "goal-okrs:restore",
      "goal-okrs:force-delete",
      "organization:read",
      "organization:update",
      "invitation:read",
      "invitation:create",
      "invitation:cancel",
      "checklist-template:read",
      "checklist-template:create",
      "checklist-template:update",
      "checklist-template:delete",
      "role:read",
      "role:create",
      "role:update",
      "role:delete",
      "role:assign",
      "role:attach-permission",
      "role:detach-permission",
      "role:update-hierarchy",
      "project-doc:view",
      "project-doc:create",
      "project-doc:edit",
      "project-doc:delete",
      "project-doc:comment",
      "project-doc:share",
      "project-doc:manage-permissions",
      "project-doc:restore",
      "project-doc:version-history",
    ],
  },
  {
    name: "workspace_admin",
    permissions: [
      "workspace:read",
      "workspace:update",
      "workspace:invite-members",
      "workspace:remove-members",
      "project:read",
      "project:create",
      "project:update",
      "project:delete",
      "project:restore",
      "project:force-delete",
      "project-member:read",
      "project-member:invite-member",
      "project-member:remove-member",
      "project-vault:read",
      "project-vault:create",
      "project-vault:update",
      "project-vault:delete",
      "project-vault:restore",
      "project-vault:force-delete",
      "project-custom-field:read",
      "project-custom-field:create",
      "project-custom-field:update",
      "project-custom-field:delete",
      "project-custom-field:restore",
      "project-custom-field:force-delete",
      "project-status:read",
      "project-status:create",
      "project-status:update",
      "project-status:delete",
      "project-status:restore",
      "project-status:force-delete",
      "project-label:read",
      "project-label:update",
      "project-label:create",
      "project-label:delete",
      "project-label:restore",
      "project-label:force-delete",
      "project-webhook:read",
      "project-webhook:create",
      "project-webhook:update",
      "project-webhook:delete",
      "project-webhook:restore",
      "project-webhook:force-delete",
      "project-automation:read",
      "project-automation:create",
      "project-automation:update",
      "project-automation:delete",
      "project-automation:restore",
      "project-automation:force-delete",
      "project-epic:read",
      "project-epic:create",
      "project-epic:update",
      "project-epic:delete",
      "project-epic:restore",
      "project-epic:force-delete",
      "project-milestone:read",
      "project-milestone:create",
      "project-milestone:update",
      "project-milestone:delete",
      "project-milestone:restore",
      "project-milestone:force-delete",
      "task:read",
      "task:create",
      "task:update",
      "task:delete",
      "task:restore",
      "task:force-delete",
      "task:comment",
      "task:delete-own-comment",
      "task:delete-any-comment",
      "member:read",
      "goal-okrs:read",
      "goal-okrs:create",
      "goal-okrs:update",
      "goal-okrs:delete",
      "goal-okrs:restore",
      "goal-okrs:force-delete",
      "checklist-template:read",
      "checklist-template:create",
      "checklist-template:update",
      "checklist-template:delete",
      "project-doc:view",
      "project-doc:create",
      "project-doc:edit",
      "project-doc:delete",
      "project-doc:comment",
      "project-doc:share",
      "project-doc:manage-permissions",
      "project-doc:restore",
      "project-doc:version-history",
    ],
  },
  {
    name: "project_admin",
    permissions: [
      "workspace:read",
      "project:read",
      "project:update",
      "project-member:read",
      "project-member:invite-member",
      "project-member:remove-member",
      "project-vault:read",
      "project-vault:create",
      "project-vault:update",
      "project-vault:delete",
      "project-vault:restore",
      "project-vault:force-delete",
      "project-custom-field:read",
      "project-custom-field:create",
      "project-custom-field:update",
      "project-custom-field:delete",
      "project-custom-field:restore",
      "project-custom-field:force-delete",
      "project-status:read",
      "project-status:create",
      "project-status:update",
      "project-status:delete",
      "project-status:restore",
      "project-status:force-delete",
      "project-label:read",
      "project-label:update",
      "project-label:create",
      "project-label:delete",
      "project-label:restore",
      "project-label:force-delete",
      "project-webhook:read",
      "project-webhook:create",
      "project-webhook:update",
      "project-webhook:delete",
      "project-webhook:restore",
      "project-webhook:force-delete",
      "project-automation:read",
      "project-automation:create",
      "project-automation:update",
      "project-automation:delete",
      "project-automation:restore",
      "project-automation:force-delete",
      "project-epic:read",
      "project-epic:create",
      "project-epic:update",
      "project-epic:delete",
      "project-epic:restore",
      "project-epic:force-delete",
      "project-milestone:read",
      "project-milestone:create",
      "project-milestone:update",
      "project-milestone:delete",
      "project-milestone:restore",
      "project-milestone:force-delete",
      "task:read",
      "task:create",
      "task:update",
      "task:delete",
      "task:restore",
      "task:force-delete",
      "task:comment",
      "task:delete-own-comment",
      "task:delete-any-comment",
      "member:read",
      "goal-okrs:read",
      "goal-okrs:create",
      "goal-okrs:update",
      "goal-okrs:delete",
      "goal-okrs:restore",
      "goal-okrs:force-delete",
      "checklist-template:read",
      "checklist-template:create",
      "checklist-template:update",
      "checklist-template:delete",
      "project-doc:view",
      "project-doc:create",
      "project-doc:edit",
      "project-doc:delete",
      "project-doc:comment",
      "project-doc:share",
      "project-doc:manage-permissions",
      "project-doc:restore",
      "project-doc:version-history",
    ],
  },
  {
    name: "member",
    permissions: [
      "workspace:read",
      "project:read",
      "project-member:read",
      "project-vault:read",
      "project-custom-field:read",
      "project-status:read",
      "project-label:read",
      "project-webhook:read",
      "project-automation:read",
      "project-epic:read",
      "project-milestone:read",
      "task:read",
      "task:create",
      "task:update",
      "task:comment",
      "task:delete-own-comment",
      "member:read",
      "goal-okrs:read",
      "checklist-template:read",
      "project-doc:view",
      "project-doc:edit",
      "project-doc:comment",
    ],
  },
  {
    name: "guest",
    permissions: [
      "workspace:read",
      "project:read",
      "task:read",
      "task:comment",
      "member:read",
      "project-doc:view",
    ],
  },
];

export const rbacRepository = {
  async seedOrgDefaultRoles(
    tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
    orgId: string,
  ) {
    for (const roleDef of DEFAULT_ROLES) {
      const role = await tx.role.upsert({
        where: {
          organizationId_name: {
            organizationId: orgId,
            name: roleDef.name,
          },
        },
        update: {},
        create: {
          organizationId: orgId,
          name: roleDef.name,
          isSystemDefault: true,
        },
      });

      const perms = await tx.permission.findMany({
        where: {
          OR: roleDef.permissions.map((p: string) => {
            const [resource, action] = p.split(":");
            return { resource, action };
          }),
        },
      });

      for (const p of perms) {
        await tx.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: p.id,
            },
          },
          update: {},
          create: {
            roleId: role.id,
            permissionId: p.id,
          },
        });
      }
    }
  },

  async getPermissions() {
    return prisma.permission.findMany();
  },

  async createRole(data: {
    name: string;
    organizationId: string | null;
    isSystemDefault?: boolean;
    bypassPermissions?: boolean;
  }) {
    return prisma.role.create({
      data,
    });
  },

  async getRolesByOrganization(organizationId: string, search?: string) {
    const whereClause: Prisma.RoleWhereInput = {
      OR: [
        { organizationId },
        { organizationId: null }, // System default roles
      ],
    };

    if (search) {
      whereClause.AND = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    return prisma.role.findMany({
      where: whereClause,
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        assignments: {
          where: { organizationId },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
        _count: {
          select: {
            assignments: {
              where: { organizationId },
            },
          },
        },
      },
    });
  },

  async updateRole(
    roleId: string,
    data: {
      name?: string;
      permissionIds?: string[];
      bypassPermissions?: boolean;
    },
  ) {
    return prisma.$transaction(async (tx) => {
      const updateData: Record<string, boolean | string> = {};
      if (data.bypassPermissions !== undefined) {
        updateData.bypassPermissions = data.bypassPermissions;
      }
      if (data.name !== undefined) {
        updateData.name = data.name;
      }

      if (Object.keys(updateData).length > 0) {
        await tx.role.update({
          where: { id: roleId },
          data: updateData,
        });
      }

      if (data.permissionIds) {
        // Delete existing
        await tx.rolePermission.deleteMany({
          where: { roleId },
        });

        // Insert new
        const uniquePermissionIds = Array.from(new Set(data.permissionIds));
        if (uniquePermissionIds.length > 0) {
          await tx.rolePermission.createMany({
            data: uniquePermissionIds.map((id) => ({
              roleId,
              permissionId: id,
            })),
            skipDuplicates: true,
          });
        }
      }

      return tx.role.findUnique({
        where: { id: roleId },
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      });
    });
  },

  async getRoleById(roleId: string) {
    return prisma.role.findUnique({
      where: { id: roleId },
    });
  },

  async getUserMaxLevel(userId: string, orgId: string): Promise<number> {
    const assignments = await prisma.userRoleAssignment.findMany({
      where: {
        userId,
        organizationId: orgId,
      },
      include: {
        role: true,
      },
    });

    if (assignments.length === 0) return 0;
    return Math.max(...assignments.map((a) => a.role.level));
  },

  async updateRoleHierarchy(roleIds: string[], orgId: string) {
    return prisma.$transaction(async (tx) => {
      // Loop over roleIds backwards so the last item gets level 1, next to last gets 2, etc.
      // Wait, let's just make the first item the highest level (level = length - index).
      // Or first item = lowest level. Drag and drop lists usually have highest at top (index 0).
      // If index 0 is highest, level = roleIds.length - index
      for (let i = 0; i < roleIds.length; i++) {
        await tx.role.update({
          where: { id: roleIds[i] },
          data: { level: roleIds.length - i },
        });
      }
    });
  },

  async deleteRole(roleId: string) {
    return prisma.$transaction(async (tx) => {
      // Remove role from all users
      await tx.userRoleAssignment.deleteMany({
        where: { roleId },
      });

      // Remove all permissions from the role
      await tx.rolePermission.deleteMany({
        where: { roleId },
      });

      // Delete the role
      return tx.role.delete({
        where: { id: roleId },
      });
    });
  },

  async assignRolesToUser(data: {
    userId: string;
    roleIds: string[];
    scopeType: string;
    scopeId: string;
  }) {
    return prisma.$transaction(async (tx) => {
      // First, find existing roles for this user in this scope
      const existingAssignments = await tx.userRoleAssignment.findMany({
        where: {
          userId: data.userId,
          scopeType: data.scopeType,
          scopeId: data.scopeId,
        },
      });

      const existingRoleIds = existingAssignments.map((a) => a.roleId);

      // Calculate roles to add and roles to remove
      const rolesToAdd = data.roleIds.filter(
        (id) => !existingRoleIds.includes(id),
      );
      const rolesToRemove = existingRoleIds.filter(
        (id) => !data.roleIds.includes(id),
      );

      if (rolesToRemove.length > 0) {
        await tx.userRoleAssignment.deleteMany({
          where: {
            userId: data.userId,
            scopeType: data.scopeType,
            scopeId: data.scopeId,
            roleId: { in: rolesToRemove },
          },
        });
      }

      let organizationId: string;
      if (data.scopeType === "ORGANIZATION") {
        organizationId = data.scopeId;
      } else {
        const project = await tx.project.findUnique({
          where: { id: data.scopeId },
          select: { organizationId: true },
        });
        if (!project) throw new Error("Project not found");
        organizationId = project.organizationId;
      }

      if (rolesToAdd.length > 0) {
        await tx.userRoleAssignment.createMany({
          data: rolesToAdd.map((roleId) => ({
            userId: data.userId,
            roleId,
            scopeType: data.scopeType,
            scopeId: data.scopeId,
            organizationId,
          })),
        });
      }

      if (data.scopeType === "ORGANIZATION") {
        await syncMemberRolesToBetterAuth(
          data.userId,
          data.scopeId,
          tx as unknown as Parameters<typeof syncMemberRolesToBetterAuth>[2],
        );
      }

      return tx.userRoleAssignment.findMany({
        where: {
          userId: data.userId,
          scopeType: data.scopeType,
          scopeId: data.scopeId,
        },
      });
    });
  },

  async removeRolesFromUser(data: {
    userId: string;
    roleIds: string[];
    scopeType: string;
    scopeId: string;
  }) {
    const res = await prisma.userRoleAssignment.deleteMany({
      where: {
        userId: data.userId,
        scopeType: data.scopeType,
        scopeId: data.scopeId,
        roleId: { in: data.roleIds },
      },
    });

    if (data.scopeType === "ORGANIZATION") {
      await syncMemberRolesToBetterAuth(data.userId, data.scopeId);
    }

    return res;
  },

  async getUserAssignments(
    userId: string,
    scopeType?: string,
    scopeId?: string,
  ) {
    return (
      prisma.userRoleAssignment?.findMany({
        where: {
          userId,
          ...(scopeType && { scopeType }),
          ...(scopeId && { scopeId }),
          role: {
            deletedAt: null,
          },
        },
        include: {
          role: true,
        },
      }) || []
    );
  },

  async getUserPermissionsInScope(
    userId: string,
    scopeType: string,
    scopeId: string,
  ) {
    const assignments =
      (await prisma.userRoleAssignment?.findMany({
        where: {
          userId,
          scopeType,
          scopeId,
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

    // Flatten permissions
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

  async hasBypassRole(
    userId: string,
    scopes: { type: string; id: string }[],
  ): Promise<boolean> {
    if (scopes.length === 0) return false;

    // Check if the user has an owner role or bypassPermissions role in any of the given scopes
    const assignments =
      (await prisma.userRoleAssignment?.findMany({
        where: {
          userId,
          OR: scopes.map((s) => ({ scopeType: s.type, scopeId: s.id })),
          role: {
            deletedAt: null,
            OR: [{ name: "owner" }, { bypassPermissions: true }],
          },
        },
      })) || [];

    return assignments.length > 0;
  },

  async isOrganizationOwner(
    userId: string,
    organizationId: string,
  ): Promise<boolean> {
    const ownerAssignment = await prisma.userRoleAssignment?.findFirst({
      where: {
        userId,
        scopeType: "ORGANIZATION",
        scopeId: organizationId,
        role: {
          name: "owner",
          deletedAt: null,
        },
      },
    });
    return !!ownerAssignment;
  },
};

async function syncMemberRolesToBetterAuth(
  userId: string,
  orgId: string,
  tx?: Prisma.TransactionClient,
) {
  const db = tx || prisma;

  // Find all active ORGANIZATION scope role assignments for this user and org
  const assignments = await (
    db.userRoleAssignment.findMany as unknown as Function
  )({
    where: {
      userId,
      scopeType: "ORGANIZATION",
      scopeId: orgId,
      role: {
        deletedAt: null,
      },
    },
    include: {
      role: true,
    },
  });

  const roleNames = assignments
    .map((a: { role: { name: string } }) => a.role.name.toLowerCase())
    .join(",");

  // Update the Better Auth member record
  await (db.member.updateMany as unknown as Function)({
    where: {
      userId,
      organizationId: orgId,
    },
    data: {
      role: roleNames || "member",
    },
  });
}
