import { Request, Response, NextFunction } from "express";

import prisma from "../../lib/prisma";

export const requireOrgAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.auth?.user?.id || req.user?.id;
    const { orgSlug } = req.params as { orgSlug?: string };

    if (!userId || !orgSlug) {
      res.status(401).json({ error: "Unauthorized: Missing user or org identification" });
      return;
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orgSlug);
    const org = await prisma.organization.findFirst({
      where: {
        deletedAt: null,
        OR: [
          ...(isUuid ? [{ id: orgSlug }] : []),
          { slug: orgSlug },
        ],
      },
      select: { id: true, ownerId: true },
    });

    const userIdStr = String(userId);

    if (org && org.ownerId === userIdStr) {
      next();
      return;
    }

    const userOrg = await prisma.userOrganization.findFirst({
      where: {
        userId: userIdStr,
        organizationId: org ? org.id : undefined,
        organization: !org ? { slug: orgSlug } : undefined,
        status: "ACTIVE",
      },
    });

    if (!userOrg || (userOrg.role !== "ORG_ADMIN" && userOrg.role !== "owner" && userOrg.role !== "admin")) {
      res.status(403).json({ error: "Access denied: Org Admin privileges required" });
      return;
    }

    req.userOrg = userOrg;
    next();
  } catch (error) {
    next(error);
  }
};

export { requirePermission } from "./permissionGuard";
