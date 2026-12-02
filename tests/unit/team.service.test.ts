import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock } from "../helpers/db";
import { teamService } from "@/modules/admin/services/team.service";

describe("TeamService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createTeam", () => {
    it("creates a new team", async () => {
      const mockCreated = { id: "team-1", orgId: "org-1", name: "Engineering", description: "Eng team" };
      prismaMock.team.create.mockResolvedValueOnce(mockCreated as any);

      const result = await teamService.createTeam({
        orgId: "org-1",
        name: "Engineering",
        description: "Eng team",
      });

      expect(prismaMock.team.create).toHaveBeenCalledWith({
        data: {
          orgId: "org-1",
          name: "Engineering",
          description: "Eng team",
        },
      });
      expect(result).toEqual(mockCreated);
    });
  });

  describe("getTeams", () => {
    it("fetches teams for an organization", async () => {
      const mockTeams = [{ id: "team-1", name: "Eng", members: [] }];
      prismaMock.team.findMany.mockResolvedValueOnce(mockTeams as any);

      const result = await teamService.getTeams("org-1");

      expect(prismaMock.team.findMany).toHaveBeenCalledWith({
        where: { orgId: "org-1" },
        include: {
          members: {
            include: {},
          },
        },
      });
      expect(result).toEqual(mockTeams);
    });
  });

  describe("addMember", () => {
    it("adds a member with default role MEMBER", async () => {
      const mockMember = { id: "tm-1", teamId: "t1", userId: "u1", role: "MEMBER" };
      prismaMock.teamMember.create.mockResolvedValueOnce(mockMember as any);

      const result = await teamService.addMember("t1", "u1");

      expect(prismaMock.teamMember.create).toHaveBeenCalledWith({
        data: {
          teamId: "t1",
          userId: "u1",
          role: "MEMBER",
        },
      });
      expect(result).toEqual(mockMember);
    });

    it("adds a member with custom role", async () => {
      const mockMember = { id: "tm-2", teamId: "t1", userId: "u2", role: "LEAD" };
      prismaMock.teamMember.create.mockResolvedValueOnce(mockMember as any);

      const result = await teamService.addMember("t1", "u2", "LEAD");

      expect(prismaMock.teamMember.create).toHaveBeenCalledWith({
        data: {
          teamId: "t1",
          userId: "u2",
          role: "LEAD",
        },
      });
      expect(result).toEqual(mockMember);
    });
  });

  describe("removeMember", () => {
    it("removes a member from a team", async () => {
      const mockDeleted = { id: "tm-1" };
      prismaMock.teamMember.delete.mockResolvedValueOnce(mockDeleted as any);

      const result = await teamService.removeMember("t1", "u1");

      expect(prismaMock.teamMember.delete).toHaveBeenCalledWith({
        where: {
          teamId_userId: {
            teamId: "t1",
            userId: "u1",
          },
        },
      });
      expect(result).toEqual(mockDeleted);
    });
  });
});
