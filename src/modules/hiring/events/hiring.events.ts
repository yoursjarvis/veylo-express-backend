import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";

export interface CandidateHiredEvent {
  eventType: "hiring.candidate.hired";
  orgId: string;
  candidateId: string;
  firstName: string;
  lastName: string;
  email: string;
  userId?: string;
  jobTitle?: string;
  department?: string;
}

export async function publishCandidateHired(
  event: Omit<CandidateHiredEvent, "eventType">,
): Promise<void> {
  const payload: CandidateHiredEvent = {
    eventType: "hiring.candidate.hired",
    ...event,
  };
  await kafkaClient.publish(KAFKA_TOPICS.CANDIDATE_HIRED, payload);
}
