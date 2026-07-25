import { Request, Response } from "express";

import { seatService } from "../services/seat.service";

export class MarketplaceController {
  async updateAppSubscriptions(req: Request, res: Response): Promise<void> {
    const { orgId, isPmEnabled, isHrmsEnabled, isHiringEnabled } = req.body as {
      orgId?: string;
      isPmEnabled?: boolean;
      isHrmsEnabled?: boolean;
      isHiringEnabled?: boolean;
    };

    const targetOrgId = orgId || req.userOrg?.organizationId;
    if (!targetOrgId) {
      res.status(400).json({ error: "Organization ID is required" });
      return;
    }

    const updated = await seatService.updateModuleEnablement({
      orgId: targetOrgId,
      isPmEnabled,
      isHrmsEnabled,
      isHiringEnabled,
    });

    res.json({ data: updated });
  }
}

export const marketplaceController = new MarketplaceController();
