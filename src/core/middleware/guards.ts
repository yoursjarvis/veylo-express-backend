import { Request, Response, NextFunction } from "express";

import prisma from "../../lib/prisma";

export const requireOrgAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { orgSlug } = req.params as { orgSlug?: string };

    if (!userId || !orgSlug) {
      res.status(401).json({ error: "Unauthorized: Missing user or org identification" });
      return;
    }

    const userOrg = await prisma.userOrganization.findFirst({
      where: {
        userId,
        organization: { slug: orgSlug },
        status: "ACTIVE",
      },
    });

    if (!userOrg || userOrg.role !== "ORG_ADMIN") {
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
