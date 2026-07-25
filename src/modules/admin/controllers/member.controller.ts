import { Request, Response } from "express";

import { invitationService } from "../services/invitation.service";
import { seatService } from "../services/seat.service";

export class MemberController {
  async inviteMember(req: Request, res: Response): Promise<void> {
    const { email, role, hasPmAccess, hasHrmsAccess, hasHiringAccess } = req.body as {
      email: string;
      role?: string;
      hasPmAccess?: boolean;
      hasHrmsAccess?: boolean;
      hasHiringAccess?: boolean;
    };

    const orgId = req.userOrg?.organizationId || (req.body.orgId as string);
    if (!orgId || !email) {
      res.status(400).json({ error: "orgId and email are required" });
      return;
    }

    const invitation = await invitationService.createInvitation({
      orgId,
      email,
      role,
      hasPmAccess,
      hasHrmsAccess,
      hasHiringAccess,
    });

    res.status(201).json({ data: invitation });
  }

  async updateMemberSeats(req: Request, res: Response): Promise<void> {
    const { userId, hasPmAccess, hasHrmsAccess, hasHiringAccess } = req.body as {
      userId: string;
      hasPmAccess?: boolean;
      hasHrmsAccess?: boolean;
      hasHiringAccess?: boolean;
    };

    const orgId = req.userOrg?.organizationId || (req.body.orgId as string);
    if (!orgId || !userId) {
      res.status(400).json({ error: "orgId and userId are required" });
      return;
    }

    const updated = await seatService.updateModuleAccess({
      userId,
      orgId,
      hasPmAccess,
      hasHrmsAccess,
      hasHiringAccess,
    });

    res.json({ data: updated });
  }
}

export const memberController = new MemberController();
