/**
 * Centralized Kafka topic name constants.
 * All topic names used across the application should be defined here
 * to avoid string duplication and ease future microservices migration.
 */
export const KAFKA_TOPICS = {
  /** Fired when an organization is soft-deleted */
  ORGANIZATION_DELETED: "organization.deleted",

  /** Audit log events for all tracked Prisma mutations and explicit service calls */
  AUDIT_LOGS: "audit.logs",

  /** Hiring module publishes when a candidate is hired */
  CANDIDATE_HIRED: "hiring.candidate.hired",

  /** HRMS module publishes when an employee record is onboarded */
  EMPLOYEE_ONBOARDED: "hrms.employee.onboarded",
} as const;

export type KafkaTopic = (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS];
