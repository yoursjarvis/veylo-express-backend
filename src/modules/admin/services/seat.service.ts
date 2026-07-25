import prisma from "../../../lib/prisma";

export interface SeatUpdatePayload {
  userId: string;
  orgId: string;
  hasPmAccess?: boolean;
  hasHrmsAccess?: boolean;
  hasHiringAccess?: boolean;
}

export interface ModuleEnablementPayload {
  orgId: string;
  isPmEnabled?: boolean;
  isHrmsEnabled?: boolean;
  isHiringEnabled?: boolean;
}

export class SeatService {
  async updateModuleAccess(payload: SeatUpdatePayload) {
    const { userId, orgId, hasPmAccess, hasHrmsAccess, hasHiringAccess } = payload;
    return prisma.userOrganization.update({
      where: {
        userId_organizationId: {
          userId,
          organizationId: orgId,
        },
      },
      data: {
        ...(hasPmAccess !== undefined && { hasPmAccess }),
        ...(hasHrmsAccess !== undefined && { hasHrmsAccess }),
        ...(hasHiringAccess !== undefined && { hasHiringAccess }),
      },
    });
  }

  async updateModuleEnablement(payload: ModuleEnablementPayload) {
    const { orgId, isPmEnabled, isHrmsEnabled, isHiringEnabled } = payload;
    return prisma.organization.update({
      where: { id: orgId },
      data: {
        ...(isPmEnabled !== undefined && { isPmEnabled }),
        ...(isHrmsEnabled !== undefined && { isHrmsEnabled }),
        ...(isHiringEnabled !== undefined && { isHiringEnabled }),
      },
    });
  }
}

export const seatService = new SeatService();
