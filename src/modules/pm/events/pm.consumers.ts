import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";
import { pmCascadeDeleteService } from "@/modules/pm/services/cascade-delete.service";
import { logger } from "@/lib/logger";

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
}
