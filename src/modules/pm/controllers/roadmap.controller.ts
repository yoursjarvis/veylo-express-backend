import { Request, Response } from "express";

import prisma from "@/lib/prisma";

export class PMRoadmapController {
  async getRoadmap(req: Request, res: Response): Promise<void> {
    const orgId = req.userOrg?.organizationId || (req.query.orgId as string);

    if (!orgId) {
      res.status(400).json({ error: "orgId is required" });
      return;
    }

    const epics = await prisma.epic.findMany({
      where: { organizationId: orgId, deletedAt: null },
      include: {
        project: true,
        tasks: true,
      },
    });

    res.json({ data: epics });
  }
}

export const pmRoadmapController = new PMRoadmapController();
