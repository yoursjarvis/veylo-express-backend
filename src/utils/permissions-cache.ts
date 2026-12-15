import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { redis } from "@/lib/redis";

/**
 * Increments the permissions version for a specific user to invalidate their frontend cache.
 */
export async function invalidateUserPermissionsCache(userId: string) {
  try {
    await redis.incr(`admin:user:permissions_version:${userId}`);
  } catch (error) {
    logger.error(
      { error, userId },
      "Failed to invalidate user permissions cache",
    );
  }
}

/**
 * Invalidates cache for all users assigned to a specific role.
 * Used when a role's permissions change or a role is deleted.
 */
export async function invalidateRolePermissionsCache(roleId: string) {
  try {
    const assignments = await prisma.userRoleAssignment?.findMany({
      where: { roleId },
      select: { userId: true },
      distinct: ["userId"],
    });

    if (assignments && assignments.length > 0) {
      const pipeline = redis.pipeline();
      assignments.forEach((assignment) => {
        pipeline.incr(`admin:user:permissions_version:${assignment.userId}`);
      });
      await pipeline.exec();
    }
  } catch (error) {
    logger.error(
      { error, roleId },
      "Failed to invalidate role permissions cache",
    );
  }
}

export interface CachedEffectivePermissions {
  permissions: string[];
  deniedPermissions: string[];
  allowedPermissions: string[];
  isBypass: boolean;
  isCreator: boolean;
}

export async function getUserPermissionsVersion(
  userId: string,
): Promise<string> {
  try {
    if (typeof redis?.get !== "function") return "0";
    const v = await redis.get(`admin:user:permissions_version:${userId}`);
    return v || "0";
  } catch {
    return "0";
  }
}

export async function getCachedEffectivePermissions(
  userId: string,
  scopeKey: string,
): Promise<CachedEffectivePermissions | null> {
  try {
    if (typeof redis?.get !== "function") return null;
    const version = await getUserPermissionsVersion(userId);
    const raw = await redis.get(
      `admin:user:eff_perms:${userId}:v${version}:${scopeKey}`,
    );
    if (!raw) return null;
    return JSON.parse(raw) as CachedEffectivePermissions;
  } catch {
    return null;
  }
}

export async function setCachedEffectivePermissions(
  userId: string,
  scopeKey: string,
  value: CachedEffectivePermissions,
): Promise<void> {
  try {
    if (typeof redis?.set !== "function") return;
    const version = await getUserPermissionsVersion(userId);
    await redis.set(
      `admin:user:eff_perms:${userId}:v${version}:${scopeKey}`,
      JSON.stringify(value),
      "EX",
      300,
    );
  } catch {
    // Non-fatal cache write failure
  }
}
