import type { Request, Response } from "express";

import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import { setupOrgSchema } from "@/core/validators/org.validator";
import { auth } from "@/lib/auth/auth";
import { betterAuthHeaders } from "@/lib/auth/node-headers";
import { orgService } from "@/modules/admin/services/org.service";

export const orgController = {
  setupOrganization: asyncHandler(async (req: Request, res: Response) => {
    const session = await auth.api.getSession({
      headers: betterAuthHeaders(req),
    });

    if (!session?.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const validatedData = setupOrgSchema.parse(req.body);

    const result = await orgService.setupOrganization(
      session.user.id,
      session.session,
      validatedData,
      req.file,
    );

    return res.status(201).json({
      message: "Organization created successfully",
      data: result,
    });
  }),
};
