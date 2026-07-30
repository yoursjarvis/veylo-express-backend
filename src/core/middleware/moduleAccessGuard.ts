import { Request, Response, NextFunction } from "express";

export const requireModuleAccess = (moduleName: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userOrg = req.userOrg as Record<string, unknown> | undefined;
    if (!userOrg) {
      res.status(401).json({ error: "Unauthorized: Active organization context missing" });
      return;
    }

    const accessFlagKey = `has${moduleName.charAt(0).toUpperCase()}${moduleName.slice(1).toLowerCase()}Access`;
    const hasAccess = Boolean(userOrg[accessFlagKey]);

    if (!hasAccess) {
      res.status(403).json({ error: `Access Denied: Missing seat license for '${moduleName}' module` });
      return;
    }

    next();
  };
};
