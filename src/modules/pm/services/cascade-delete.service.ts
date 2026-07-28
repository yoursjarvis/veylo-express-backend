import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";

export const pmCascadeDeleteService = {
  async softDeleteOrganizationData(organizationId: string) {
    logger.info({ organizationId }, "Beginning PM domain soft delete cascade for organization");
    const now = new Date();

    try {
      await prisma.$transaction([
        prisma.pMProject.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.pMTask.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.epic.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.label.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.milestone.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.pMSprint.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.vault.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.vaultService.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.vaultItem.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.objective.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.keyResult.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deletedAt: now },
        }),
        prisma.projectDoc.updateMany({
          where: { organizationId, deletedAt: null },
          data: { deleted: true, deletedAt: now },
        }),
      ]);

      logger.info({ organizationId }, "Completed PM domain soft delete cascade for organization");
    } catch (error) {
      logger.error({ error, organizationId }, "Error running PM domain soft delete cascade");
      throw error;
    }
  },
};
