export default {
  brokers: process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(",") : ["localhost:29092"],
  clientId: process.env.KAFKA_CLIENT_ID || "veylo-backend",
  groupId: process.env.KAFKA_GROUP_ID || "veylo-pm-cascade-delete",
  auditLogGroupId: process.env.KAFKA_AUDIT_LOG_GROUP_ID || "veylo-audit-log-writer",
};
