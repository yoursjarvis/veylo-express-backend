import { Request, Response, NextFunction } from "express";

import { PermissionCode } from "../constants/permissions";

export const requirePermission = (permissionCode: PermissionCode) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userPermissions: string[] = req.user?.permissions || [];

    if (!userPermissions.includes(permissionCode) && !userPermissions.includes("*")) {
      res.status(403).json({
        error: `Permission Denied: Missing required permission '${permissionCode}'`,
      });
      return;
    }

    next();
  };
};
