import { PrismaPg } from "@prisma/adapter-pg";

import { config } from "@/utils/config";

import { PrismaClient } from "../../generated/prisma/client.js";

import { auditLogExtension } from "./prisma-extensions/audit-log.extension";
import { softDeleteExtension } from "./prisma-extensions/soft-delete";

const adapter = new PrismaPg({
  connectionString: config("database.postgress.url"),
});

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

const rawBasePrisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });

const basePrisma = new Proxy(rawBasePrisma, {
  get(target: any, prop: string | symbol, receiver: any) {
    if (prop === "member") {
      return target.userOrganization;
    }
    if (prop === "invitation") {
      return target.organizationInvitation;
    }
    return Reflect.get(target, prop, receiver);
  },
});

const prisma = (basePrisma as PrismaClient)
  .$extends(softDeleteExtension)
  .$extends(auditLogExtension);

if (config("app.env") !== "production") globalForPrisma.prisma = rawBasePrisma;

export { basePrisma };
export default prisma;
// Trigger restart
