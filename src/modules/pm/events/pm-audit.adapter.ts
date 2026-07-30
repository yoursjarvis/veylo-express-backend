import type { Request } from "express";
import { kafkaClient } from "@/lib/kafka/kafka.client";
import { KAFKA_TOPICS } from "@/lib/kafka/kafka.topics";

export const pmAuditAdapter = {
  async log(data: {
    organizationId: string;
    userId: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    entityName?: string | null;
    description: string;
    metadata?: Record<string, unknown>;
    req?: Request;
  }) {
    const ipAddress = data.req
      ? (data.req.headers["x-forwarded-for"] as string) || data.req.ip || null
      : null;
    const userAgent = data.req
      ? data.req.headers["user-agent"] || null
      : null;

    await kafkaClient.publish(KAFKA_TOPICS.AUDIT_LOGS, {
      organizationId: data.organizationId,
      userId: data.userId,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId ?? null,
      entityName: data.entityName ?? null,
      description: data.description,
      metadata: data.metadata ?? undefined,
      ipAddress,
      userAgent,
    });
  },
};
