import prisma from "@/lib/prisma";
import type { Prisma } from "../../../../generated/prisma/client.js";

export const orgMembersRepository = {
  async findCallerMember(organizationId: string, userId: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organizationId);
    let resolvedOrgId = organizationId;
    let org: { id: string; ownerId: string | null } | null = null;

    if (!isUuid) {
      org = await prisma.organization.findFirst({
        where: { slug: organizationId, deletedAt: null },
        select: { id: true, ownerId: true },
      });
      if (org) {
        resolvedOrgId = org.id;
      }
    }

    const member = await prisma.userOrganization.findFirst({
      where: {
        organizationId: resolvedOrgId,
        userId,
      },
    });

    if (member) return member;

    try {
      if (!org && isUuid && typeof prisma.organization?.findUnique === "function") {
        org = await prisma.organization.findUnique({
          where: { id: resolvedOrgId },
          select: { id: true, ownerId: true },
        });
      }

      if (org && org.ownerId === userId) {
        try {
          if (typeof prisma.userOrganization?.upsert === "function") {
            return await prisma.userOrganization.upsert({
              where: {
                userId_organizationId: {
                  userId,
                  organizationId: resolvedOrgId,
                },
              },
              create: {
                userId,
                organizationId: resolvedOrgId,
                role: "ORG_ADMIN",
              },
              update: {},
            });
          }
        } catch {}

        return {
          id: `owner-${userId}`,
          userId,
          organizationId: resolvedOrgId,
          role: "ORG_ADMIN",
        } as any;
      }
    } catch {}

    return null;
  },

  async findTargetMember(organizationId: string, targetUserId: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organizationId);
    let resolvedOrgId = organizationId;
    let org: { id: string; ownerId: string | null } | null = null;

    if (!isUuid) {
      org = await prisma.organization.findFirst({
        where: { slug: organizationId, deletedAt: null },
        select: { id: true, ownerId: true },
      });
      if (org) {
        resolvedOrgId = org.id;
      }
    }

    const member = await prisma.userOrganization.findFirst({
      where: {
        organizationId: resolvedOrgId,
        userId: targetUserId,
      },
    });

    if (member) return member;

    try {
      if (!org && isUuid && typeof prisma.organization?.findUnique === "function") {
        org = await prisma.organization.findUnique({
          where: { id: resolvedOrgId },
          select: { id: true, ownerId: true },
        });
      }

      if (org && org.ownerId === targetUserId) {
        try {
          if (typeof prisma.userOrganization?.upsert === "function") {
            return await prisma.userOrganization.upsert({
              where: {
                userId_organizationId: {
                  userId: targetUserId,
                  organizationId: resolvedOrgId,
                },
              },
              create: {
                userId: targetUserId,
                organizationId: resolvedOrgId,
                role: "ORG_ADMIN",
              },
              update: {},
            });
          }
        } catch {}

        return {
          id: `owner-${targetUserId}`,
          userId: targetUserId,
          organizationId: resolvedOrgId,
          role: "ORG_ADMIN",
        } as any;
      }
    } catch {}

    return null;
  },

  async banUser(id: string, reason: string) {
    return prisma.user.update({
      where: { id },
      data: {
        banned: true,
        banReason: reason,
      },
    });
  },

  async unbanUser(id: string) {
    return prisma.user.update({
      where: { id },
      data: {
        banned: false,
        banReason: null,
        banExpires: null,
      },
    });
  },

  async deleteSessionsByUserId(userId: string) {
    return prisma.session.deleteMany({
      where: { userId },
    });
  },

  async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  async createSession(data: {
    userId: string;
    token: string;
    expiresAt: Date;
    impersonatedBy: string;
  }) {
    return prisma.session.create({
      data,
    });
  },

  async findMembers(params: {
    activeOrgId: string;
    limit: number;
    cursor?: string;
    search?: string;
    role?: string;
    status?: string;
  }) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.activeOrgId);
    let resolvedOrgId = params.activeOrgId;
    let foundOrg: { id: string; createdAt: Date; updatedAt: Date; owner: any } | null = null;

    if (!isUuid) {
      const org = await prisma.organization.findFirst({
        where: { slug: params.activeOrgId, deletedAt: null },
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              banned: true,
              banReason: true,
              isActive: true,
              lastLoginAt: true,
            },
          },
        },
      });
      if (org) {
        resolvedOrgId = org.id;
        foundOrg = org;
      }
    }

    const userWhere: Prisma.UserWhereInput = {};
    if (params.search) {
      userWhere.OR = [
        { name: { contains: params.search, mode: "insensitive" } },
        { email: { contains: params.search, mode: "insensitive" } },
      ];
    }
    if (params.status === "banned") {
      userWhere.banned = true;
    } else if (params.status === "active") {
      userWhere.banned = false;
    }

    const where: Prisma.UserOrganizationWhereInput = {
      organizationId: resolvedOrgId,
    };

    if (params.search || params.status) {
      where.user = userWhere;
    }

    const members = await prisma.userOrganization.findMany({
      where,
      take: params.limit + 1,
      cursor: params.cursor ? { id: params.cursor } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            banned: true,
            banReason: true,
            isActive: true,
            lastLoginAt: true,
          },
        },
      },
    });

    try {
      let org = foundOrg;
      if (!org && isUuid && typeof prisma.organization?.findUnique === "function") {
        org = await prisma.organization.findUnique({
          where: { id: resolvedOrgId },
          include: {
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                banned: true,
                banReason: true,
                isActive: true,
                lastLoginAt: true,
              },
            },
          },
        });
      }

      if (org?.owner && !members.some((m) => m.userId === org?.owner?.id)) {
        // Auto-heal missing UserOrganization row if not present
        try {
          if (typeof prisma.userOrganization?.upsert === "function") {
            await prisma.userOrganization.upsert({
              where: {
                userId_organizationId: {
                  userId: org.owner.id,
                  organizationId: resolvedOrgId,
                },
              },
              create: {
                userId: org.owner.id,
                organizationId: resolvedOrgId,
                role: "ORG_ADMIN",
              },
              update: {},
            });
          }
        } catch {}

        const ownerUser = org.owner;
        const matchesSearch =
          !params.search ||
          ownerUser.name?.toLowerCase().includes(params.search.toLowerCase()) ||
          ownerUser.email?.toLowerCase().includes(params.search.toLowerCase());
        const matchesStatus =
          !params.status ||
          (params.status === "banned" ? ownerUser.banned : !ownerUser.banned);

        if (matchesSearch && matchesStatus) {
          members.unshift({
            id: `org-owner-${org.owner.id}`,
            userId: org.owner.id,
            organizationId: resolvedOrgId,
            role: "ORG_ADMIN",
            hasPmAccess: true,
            hasHrmsAccess: false,
            hasHiringAccess: false,
            status: "ACTIVE",
            banned: ownerUser.banned ?? false,
            banReason: ownerUser.banReason ?? null,
            banExpires: null,
            createdAt: org.createdAt,
            updatedAt: org.updatedAt,
            user: ownerUser,
          } as any);
        }
      }
    } catch {}

    const userIds = Array.from(new Set(members.map((m) => m.userId)));
    const assignments = (userIds.length > 0 && typeof prisma.userRoleAssignment?.findMany === "function")
      ? await prisma.userRoleAssignment.findMany({
          where: {
            userId: { in: userIds },
            organizationId: resolvedOrgId,
          },
          include: {
            role: { select: { name: true } },
          },
        })
      : [];

    const assignmentsByUser = new Map<string, typeof assignments>();
    for (const a of assignments) {
      const list = assignmentsByUser.get(a.userId) || [];
      list.push(a);
      assignmentsByUser.set(a.userId, list);
    }

    return members.map((m) => {
      const userAssignments = assignmentsByUser.get(m.userId) || [];
      const userInfo = m.user || {
        id: m.userId,
        name: null,
        email: null,
        image: null,
      };
      return {
        ...m,
        name: userInfo.name,
        email: userInfo.email,
        image: userInfo.image,
        avatar: userInfo.image,
        user: {
          ...userInfo,
          _count: { roleAssignments: userAssignments.length },
          roleAssignments: userAssignments,
        },
      };
    });
  },

  async findInvitationById(id: string) {
    return prisma.organizationInvitation.findUnique({
      where: { id },
      include: {
        organization: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
  },

  async findPendingInvitations(organizationId: string) {
    return prisma.organizationInvitation.findMany({
      where: {
        orgId: organizationId,
        status: "PENDING",
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findInvitationInOrg(id: string, organizationId: string) {
    return prisma.organizationInvitation.findFirst({
      where: {
        id,
        orgId: organizationId,
      },
    });
  },
};
