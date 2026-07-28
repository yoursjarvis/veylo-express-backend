import { KafkaJS } from "@confluentinc/kafka-javascript";
import { config } from "@/utils/config";
import { logger } from "@/lib/logger";

const { Kafka } = KafkaJS;

class KafkaClient {
  private kafka: InstanceType<typeof Kafka> | null = null;
  private producer: ReturnType<InstanceType<typeof Kafka>["producer"]> | null = null;
  private consumer: ReturnType<InstanceType<typeof Kafka>["consumer"]> | null = null;
  private consumerCallbacks: Map<string, (payload: any) => Promise<void>> = new Map();
  private isConnected = false;

  constructor() {
    const brokers = config("kafka.brokers");
    const clientId = config("kafka.clientId");

    try {
      this.kafka = new Kafka({
        kafkaJS: {
          clientId,
          brokers,
          logLevel: KafkaJS.logLevel.ERROR,
        },
      });
    } catch (error) {
      logger.error({ error }, "Failed to initialize Kafka client");
    }
  }

  async connectProducer() {
    if (!this.kafka) return;
    try {
      this.producer = this.kafka.producer();
      await this.producer.connect();
      this.isConnected = true;
      logger.info("Kafka Producer connected successfully");
    } catch (error) {
      logger.error({ error }, "Failed to connect Kafka Producer. Continuing without event publishing.");
    }
  }

  async publish(topic: string, payload: any) {
    if (!this.producer || !this.isConnected) {
      logger.warn({ topic, payload }, "Kafka producer not connected. Event was not published.");
      return;
    }

    try {
      await this.producer.send({
        topic,
        messages: [
          {
            value: JSON.stringify(payload),
          },
        ],
      });
      logger.info({ topic }, "Published event to Kafka");
    } catch (error) {
      logger.error({ error, topic }, "Failed to publish event to Kafka");
    }
  }

  registerConsumer(topic: string, callback: (payload: any) => Promise<void>) {
    this.consumerCallbacks.set(topic, callback);
  }

  async startConsumer() {
    if (!this.kafka || this.consumerCallbacks.size === 0) return;

    const groupId = config("kafka.groupId");
    try {
      this.consumer = this.kafka.consumer({ kafkaJS: { groupId } });
      await this.consumer.connect();

      const topics = Array.from(this.consumerCallbacks.keys());
      await this.consumer.subscribe({ topics, fromBeginning: false } as any);
      for (const topic of topics) {
        logger.info({ topic }, "Subscribed to Kafka topic");
      }

      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          const callback = this.consumerCallbacks.get(topic);
          if (!callback) return;

          try {
            const rawValue = message.value?.toString();
            const payload = rawValue ? JSON.parse(rawValue) : null;
            await callback(payload);
          } catch (error) {
            logger.error({ error, topic, partition }, "Error processing Kafka message");
          }
        },
      });

      logger.info("Kafka Consumer running");
    } catch (error) {
      logger.error({ error }, "Failed to start Kafka Consumer");
    }
  }

  async disconnect() {
    try {
      if (this.producer) await this.producer.disconnect();
      if (this.consumer) await this.consumer.disconnect();
      logger.info("Disconnected Kafka client");
    } catch (error) {
      logger.error({ error }, "Error disconnecting Kafka client");
    }
  }
}

export const kafkaClient = new KafkaClient();
