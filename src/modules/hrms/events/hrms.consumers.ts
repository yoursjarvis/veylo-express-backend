import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import type { CandidateHiredEvent } from "@/modules/hiring/events/hiring.events";

import { publishEmployeeOnboarded } from "./hrms.events";

export function registerHrmsKafkaConsumers() {
  kafkaClient.registerConsumer(
    KAFKA_TOPICS.CANDIDATE_HIRED,
    async (payload: Partial<CandidateHiredEvent> | null) => {
      logger.info(
        { payload },
        "Received hiring.candidate.hired event via Kafka in HRMS consumer",
      );

      if (!payload?.orgId || !payload?.candidateId || !payload?.email) {
        logger.warn(
          { payload },
          "Invalid payload received for hiring.candidate.hired topic",
        );
        return;
      }

      try {
        // Resolve existing user account if the hired candidate already registered
        const existingUser = payload.userId
          ? { id: payload.userId }
          : await prisma.user.findUnique({
              where: { email: payload.email.trim().toLowerCase() },
              select: { id: true },
            });

        // Forward onboarding event so PM (and future HRMS Employee table logic)
        // can provision module access asynchronously.
        await publishEmployeeOnboarded({
          orgId: payload.orgId,
          employeeId: payload.candidateId,
          userId: existingUser?.id,
          email: payload.email,
        });
      } catch (error) {
        logger.error(
          { error, payload },
          "Failed to process hiring.candidate.hired event in HRMS consumer",
        );
      }
    },
  );
}
