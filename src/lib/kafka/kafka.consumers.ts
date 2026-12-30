import { registerHrmsKafkaConsumers } from "@/modules/hrms/events/hrms.consumers";
import { registerPmKafkaConsumers } from "@/modules/pm/events/pm.consumers";

export function registerKafkaConsumers() {
  registerHrmsKafkaConsumers();
  registerPmKafkaConsumers();
}
