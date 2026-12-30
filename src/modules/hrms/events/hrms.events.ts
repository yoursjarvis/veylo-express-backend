import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";

export interface EmployeeOnboardedEvent {
  eventType: "hrms.employee.onboarded";
  orgId: string;
  employeeId: string;
  userId?: string;
  email: string;
}

export async function publishEmployeeOnboarded(
  event: Omit<EmployeeOnboardedEvent, "eventType">,
): Promise<void> {
  const payload: EmployeeOnboardedEvent = {
    eventType: "hrms.employee.onboarded",
    ...event,
  };
  await kafkaClient.publish(KAFKA_TOPICS.EMPLOYEE_ONBOARDED, payload);
}
