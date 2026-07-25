import prisma from "../../../lib/prisma";

export interface CreateTeamPayload {
  orgId: string;
  name: string;
  description?: string;
}

export class TeamService {
  async createTeam(payload: CreateTeamPayload) {
    return prisma.team.create({
      data: {
        orgId: payload.orgId,
        name: payload.name,
        description: payload.description,
      },
    });
  }

  async getTeams(orgId: string) {
    return prisma.team.findMany({
      where: { orgId },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async addMember(teamId: string, userId: string, role = "MEMBER") {
    return prisma.teamMember.create({
      data: {
        teamId,
        userId,
        role,
      },
    });
  }

  async removeMember(teamId: string, userId: string) {
    return prisma.teamMember.delete({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });
  }
}

export const teamService = new TeamService();
