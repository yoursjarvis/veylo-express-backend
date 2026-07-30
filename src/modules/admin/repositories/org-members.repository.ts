import prisma from "@/lib/prisma";
import type { Prisma } from "../../../../generated/prisma/client.js";

export const orgMembersRepository = {
  async findCallerMember(organizationId: string, userId: string) {
    return prisma.userOrganization.findFirst({
      where: {
        organizationId,
        userId,
      },
    });
  },

  async findTargetMember(organizationId: string, targetUserId: string) {
    return prisma.userOrganization.findFirst({
      where: {
        organizationId,
        userId: targetUserId,
      },
    });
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
      organizationId: params.activeOrgId,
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

    const userIds = Array.from(new Set(members.map((m) => m.userId)));
    const assignments = (userIds.length > 0 && typeof prisma.userRoleAssignment?.findMany === "function")
      ? await prisma.userRoleAssignment.findMany({
          where: {
            userId: { in: userIds },
            organizationId: params.activeOrgId,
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
      return {
        ...m,
        user: {
          ...m.user,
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
