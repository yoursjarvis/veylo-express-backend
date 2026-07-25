import { Request, Response, NextFunction } from "express";

export const requireModuleAccess = (module: "pm" | "hrms" | "hiring") => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userOrg = req.userOrg;
    if (!userOrg) {
      res.status(401).json({ error: "Unauthorized: Active organization context missing" });
      return;
    }

    let hasAccess = false;
    if (module === "pm" && userOrg.hasPmAccess) hasAccess = true;
    if (module === "hrms" && userOrg.hasHrmsAccess) hasAccess = true;
    if (module === "hiring" && userOrg.hasHiringAccess) hasAccess = true;

    if (!hasAccess) {
      res.status(403).json({ error: `Access Denied: Missing seat license for '${module}' module` });
      return;
    }

    next();
  };
};
