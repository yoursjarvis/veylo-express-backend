import crypto from "crypto";

import prisma from "../../../lib/prisma";

export interface CreateInvitationPayload {
  orgId: string;
  email: string;
  role?: string;
  hasPmAccess?: boolean;
  hasHrmsAccess?: boolean;
  hasHiringAccess?: boolean;
}

export class InvitationService {
  async createInvitation(payload: CreateInvitationPayload) {
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    return prisma.organizationInvitation.create({
      data: {
        orgId: payload.orgId,
        email: payload.email,
        role: payload.role || "ORG_MEMBER",
        hasPmAccess: payload.hasPmAccess ?? true,
        hasHrmsAccess: payload.hasHrmsAccess ?? false,
        hasHiringAccess: payload.hasHiringAccess ?? false,
        token,
        expiresAt,
      },
    });
  }

  async getInvitations(orgId: string) {
    return prisma.organizationInvitation.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
    });
  }

  async cancelInvitation(id: string) {
    return prisma.organizationInvitation.delete({
      where: { id },
    });
  }
}

export const invitationService = new InvitationService();
