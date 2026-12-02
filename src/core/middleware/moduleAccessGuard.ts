import { Request, Response, NextFunction } from "express";

import prisma from "@/lib/prisma";

import { resolveSession } from "./project-access.middleware";

export const requireModuleAccess = (moduleName: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      let userOrg = req.userOrg as Record<string, unknown> | undefined;

      if (!userOrg) {
        const session = await resolveSession(req).catch(() => null);
        if (session) {
          const { activeOrgId, userId } = session;

          // Check if user is organization owner
          const org = await prisma.organization.findUnique({
            where: { id: activeOrgId },
            select: { ownerId: true },
          });

          const userOrgRecord = await prisma.userOrganization.findFirst({
            where: {
              userId,
              organizationId: activeOrgId,
            },
          });

          if (org && org.ownerId === userId) {
            userOrg = {
              userId,
              organizationId: activeOrgId,
              role: "ORG_ADMIN",
              hasPmAccess: true,
              hasHrmsAccess: true,
              hasHiringAccess: true,
              ...(userOrgRecord || {}),
            };
          } else if (userOrgRecord) {
            userOrg = userOrgRecord as Record<string, unknown>;
          }
        }
      }

      if (!userOrg) {
        res.status(401).json({ error: "Unauthorized: Active organization context missing" });
        return;
      }

      req.userOrg = userOrg as NonNullable<Express.Request["userOrg"]>;

      const accessFlagKey = `has${moduleName.charAt(0).toUpperCase()}${moduleName.slice(1).toLowerCase()}Access`;
      const hasAccess = Boolean(userOrg[accessFlagKey]);

      if (!hasAccess) {
        res.status(403).json({ error: `Access Denied: Missing seat license for '${moduleName}' module` });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
