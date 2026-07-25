import { Request, Response } from "express";

import { teamService } from "../services/team.service";

export class TeamController {
  async createTeam(req: Request, res: Response): Promise<void> {
    const { name, description } = req.body as { name: string; description?: string };
    const orgId = req.userOrg?.organizationId || (req.body.orgId as string);

    if (!orgId || !name) {
      res.status(400).json({ error: "orgId and name are required" });
      return;
    }

    const team = await teamService.createTeam({ orgId, name, description });
    res.status(201).json({ data: team });
  }

  async getTeams(req: Request, res: Response): Promise<void> {
    const orgId = req.userOrg?.organizationId || (req.query.orgId as string);
    if (!orgId) {
      res.status(400).json({ error: "orgId is required" });
      return;
    }

    const teams = await teamService.getTeams(orgId);
    res.json({ data: teams });
  }
}

export const teamController = new TeamController();
