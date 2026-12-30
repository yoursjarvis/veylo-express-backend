import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import type { EmployeeOnboardedEvent } from "@/modules/hrms/events/hrms.events";
import { pmCascadeDeleteService } from "@/modules/pm/services/cascade-delete.service";

export function registerPmKafkaConsumers() {
  kafkaClient.registerConsumer(KAFKA_TOPICS.ORGANIZATION_DELETED, async (payload) => {
    logger.info({ payload }, "Received organization.deleted event via Kafka in PM consumer");
    if (payload?.organizationId) {
      try {
        await pmCascadeDeleteService.softDeleteOrganizationData(payload.organizationId);
      } catch (error) {
        logger.error({ error, payload }, "Failed to execute PM cascade delete consumer");
      }
    } else {
      logger.warn({ payload }, "Invalid payload received for organization.deleted topic in PM consumer");
    }
  });

  kafkaClient.registerConsumer(
    KAFKA_TOPICS.EMPLOYEE_ONBOARDED,
    async (payload: Partial<EmployeeOnboardedEvent> | null) => {
      logger.info(
        { payload },
        "Received hrms.employee.onboarded event via Kafka in PM consumer",
      );

      if (!payload?.orgId || !payload?.email) {
        logger.warn(
          { payload },
          "Invalid payload received for hrms.employee.onboarded topic in PM consumer",
        );
        return;
      }

      try {
        const userId =
          payload.userId ||
          (
            await prisma.user.findUnique({
              where: { email: payload.email.trim().toLowerCase() },
              select: { id: true },
            })
          )?.id;

        if (!userId) {
          logger.info(
            { orgId: payload.orgId, email: payload.email },
            "Onboarded employee has no user account yet; skipping PM seat grant",
          );
          return;
        }

        const organization = await prisma.organization.findUnique({
          where: { id: payload.orgId },
          select: { isPmEnabled: true },
        });
        if (!organization?.isPmEnabled) {
          return;
        }

        await prisma.userOrganization.updateMany({
          where: {
            organizationId: payload.orgId,
            userId,
          },
          data: {
            hasPmAccess: true,
          },
        });

        logger.info(
          { orgId: payload.orgId, userId, employeeId: payload.employeeId },
          "Granted PM module access for onboarded employee",
        );
      } catch (error) {
        logger.error(
          { error, payload },
          "Failed to execute PM employee onboarding consumer",
        );
      }
    },
  );
}
