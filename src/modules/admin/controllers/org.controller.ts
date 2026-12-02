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

  deleteOrganization: asyncHandler(async (req: Request, res: Response) => {
    const session = await auth.api.getSession({
      headers: betterAuthHeaders(req),
    });

    if (!session?.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const orgId = req.params.orgId as string;

    const deleted = await orgService.deleteOrganization(orgId, session.user.id);

    return res.status(200).json({
      message:
        "Organization has been soft-deleted. All associated PM data will be removed asynchronously.",
      data: { id: deleted.id, deletedAt: deleted.deletedAt },
    });
  }),

  validateSlugPublic: asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    if (!slug) {
      return res.status(400).json({ valid: false, message: "Slug is required" });
    }

    const isValid = await orgService.validateSlugPublic(slug);
    return res.status(200).json({ valid: isValid });
  }),

  getMyOrganizations: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.auth?.user?.id;
    if (!userId) {
      const session = await auth.api.getSession({
        headers: betterAuthHeaders(req),
      });
      if (!session?.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const orgs = await orgService.getUserOrganizations(String(session.user.id));
      return res.status(200).json({ data: orgs });
    }

    const orgs = await orgService.getUserOrganizations(String(userId));
    return res.status(200).json({ data: orgs });
  }),
};
