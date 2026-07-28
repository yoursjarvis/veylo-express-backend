import { KafkaJS } from "@confluentinc/kafka-javascript";
import { config } from "@/utils/config";
import { logger } from "@/lib/logger";
import { KAFKA_TOPICS } from "./kafka.topics";
import prisma from "@/lib/prisma";

const { Kafka } = KafkaJS;

/**
 * Dedicated Kafka consumer for audit log writes.
 * Runs in its own consumer group (separate from the main app consumer)
 * so audit log processing doesn't block or interfere with other event consumers.
 *
 * Consumes from `audit.logs` topic and persists entries to the AuditLog table.
 */
class AuditLogKafkaConsumer {
  private consumer: ReturnType<InstanceType<typeof Kafka>["consumer"]> | null = null;
  private kafka: InstanceType<typeof Kafka> | null = null;

  constructor() {
    try {
      this.kafka = new Kafka({
        kafkaJS: {
          clientId: `${config("kafka.clientId")}-audit-consumer`,
          brokers: config("kafka.brokers"),
          logLevel: KafkaJS.logLevel.ERROR,
        },
      });
    } catch (error) {
      logger.error({ error }, "Failed to initialize Kafka client for audit log consumer");
    }
  }

  async start() {
    if (!this.kafka) return;

    const groupId = config("kafka.auditLogGroupId");

    try {
      this.consumer = this.kafka.consumer({ kafkaJS: { groupId } });
      await this.consumer.connect();

      await this.consumer.subscribe({
        topics: [KAFKA_TOPICS.AUDIT_LOGS],
        fromBeginning: false,
      } as any);

      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            const rawValue = message.value?.toString();
            if (!rawValue) return;

            const payload = JSON.parse(rawValue);
            await this.processAuditLog(payload);
          } catch (error) {
            logger.error(
              { error, topic, partition, offset: message.offset },
              "Error processing audit log Kafka message",
            );
          }
        },
      });

      logger.info({ groupId, topic: KAFKA_TOPICS.AUDIT_LOGS }, "Audit log Kafka consumer running");
    } catch (error) {
      logger.error({ error }, "Failed to start audit log Kafka consumer");
    }
  }

  private async processAuditLog(data: {
    organizationId: string;
    userId: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    entityName?: string | null;
    description: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string | null;
    userAgent?: string | null;
  }): Promise<void> {
    await prisma.auditLog.create({
      data: {
        organizationId: data.organizationId,
        userId: data.userId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId ?? null,
        entityName: data.entityName ?? null,
        description: data.description,
        metadata: data.metadata ?? undefined,
        ipAddress: data.ipAddress ?? null,
        userAgent: data.userAgent ?? null,
      },
    });
  }

  async disconnect() {
    try {
      if (this.consumer) await this.consumer.disconnect();
      logger.info("Audit log Kafka consumer disconnected");
    } catch (error) {
      logger.error({ error }, "Error disconnecting audit log Kafka consumer");
    }
  }
}

export const auditLogKafkaConsumer = new AuditLogKafkaConsumer();
