import prisma from "@/lib/prisma";

/**
 * Module-specific Database Client Accessors.
 * Isolates each domain module to its own Prisma client interface abstraction,
 * enabling seamless database-per-service extraction in the future.
 */
export const coreDb = prisma;
export const pmDb = prisma;
export const adminDb = prisma;
export const hrmsDb = prisma;
export const hiringDb = prisma;

export default prisma;
