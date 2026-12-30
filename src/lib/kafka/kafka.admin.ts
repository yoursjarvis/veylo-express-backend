import { KafkaJS } from "@confluentinc/kafka-javascript";
import { config } from "@/utils/config";
import { logger } from "@/lib/logger";
import { KAFKA_TOPICS } from "./kafka.topics";

const { Kafka } = KafkaJS;

/**
 * Auto-create Kafka topics on application startup.
 * Ensures all required topics exist before producers/consumers start.
 * Safe to call repeatedly — createTopics is idempotent.
 */
export async function ensureKafkaTopics(): Promise<void> {
  const kafka = new Kafka({
    kafkaJS: {
      clientId: `${config("kafka.clientId")}-admin`,
      brokers: config("kafka.brokers"),
      logLevel: KafkaJS.logLevel.ERROR,
    },
  });

  const admin = kafka.admin();

  try {
    await admin.connect();

    await admin.createTopics({
      topics: [
        {
          topic: KAFKA_TOPICS.ORGANIZATION_DELETED,
          numPartitions: 3,
          replicationFactor: 1,
        },
        {
          topic: KAFKA_TOPICS.AUDIT_LOGS,
          numPartitions: 6, // Higher partition count for audit log throughput
          replicationFactor: 1,
        },
        {
          topic: KAFKA_TOPICS.CANDIDATE_HIRED,
          numPartitions: 3,
          replicationFactor: 1,
        },
        {
          topic: KAFKA_TOPICS.EMPLOYEE_ONBOARDED,
          numPartitions: 3,
          replicationFactor: 1,
        },
      ],
    });

    logger.info("Kafka topics ensured successfully");
  } catch (error) {
    logger.error({ error }, "Failed to ensure Kafka topics. They may need to be created manually.");
  } finally {
    await admin.disconnect();
  }
}
