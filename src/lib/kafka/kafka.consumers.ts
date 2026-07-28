import { kafkaClient } from "./kafka.client";
import { KAFKA_TOPICS } from "./kafka.topics";
import { pmCascadeDeleteService } from "@/modules/pm/services/cascade-delete.service";
import { logger } from "@/lib/logger";

export function registerKafkaConsumers() {
  kafkaClient.registerConsumer(KAFKA_TOPICS.ORGANIZATION_DELETED, async (payload) => {
    logger.info({ payload }, "Received organization.deleted event via Kafka");
    if (payload?.organizationId) {
      try {
        await pmCascadeDeleteService.softDeleteOrganizationData(payload.organizationId);
      } catch (error) {
        logger.error({ error, payload }, "Failed to execute cascade delete consumer");
      }
    } else {
      logger.warn({ payload }, "Invalid payload received for organization.deleted topic");
    }
  });
}
