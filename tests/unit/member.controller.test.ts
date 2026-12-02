import { describe, it, expect, vi, beforeEach } from "vitest";
import { memberController } from "@/modules/admin/controllers/member.controller";
import { invitationService } from "@/modules/admin/services/invitation.service";
import { seatService } from "@/modules/admin/services/seat.service";

vi.mock("@/modules/admin/services/invitation.service", () => ({
  invitationService: {
    createInvitation: vi.fn(),
  },
}));

vi.mock("@/modules/admin/services/seat.service", () => ({
  seatService: {
    updateModuleAccess: vi.fn(),
  },
}));

describe("MemberController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function createMockRes() {
    const res: any = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  }

  describe("inviteMember", () => {
    it("returns 400 if orgId or email is missing", async () => {
      const req1: any = { body: { email: "test@example.com" }, userOrg: undefined };
      const res1 = createMockRes();
      await memberController.inviteMember(req1, res1);
      expect(res1.status).toHaveBeenCalledWith(400);
      expect(res1.json).toHaveBeenCalledWith({ error: "orgId and email are required" });

      const req2: any = { body: { orgId: "org-1" }, userOrg: undefined };
      const res2 = createMockRes();
      await memberController.inviteMember(req2, res2);
      expect(res2.status).toHaveBeenCalledWith(400);
    });

    it("creates invitation successfully using req.userOrg", async () => {
      const req: any = {
        body: {
          email: "test@example.com",
          role: "ADMIN",
          hasPmAccess: true,
          hasHrmsAccess: false,
          hasHiringAccess: true,
        },
        userOrg: { organizationId: "org-100" },
      };
      const res = createMockRes();
      const mockInvite = { id: "inv-1", email: "test@example.com" };
      vi.mocked(invitationService.createInvitation).mockResolvedValueOnce(mockInvite as any);

      await memberController.inviteMember(req, res);

      expect(invitationService.createInvitation).toHaveBeenCalledWith({
        orgId: "org-100",
        email: "test@example.com",
        role: "ADMIN",
        hasPmAccess: true,
        hasHrmsAccess: false,
        hasHiringAccess: true,
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ data: mockInvite });
    });

    it("creates invitation successfully using req.body.orgId", async () => {
      const req: any = {
        body: {
          orgId: "org-200",
          email: "test2@example.com",
        },
      };
      const res = createMockRes();
      const mockInvite = { id: "inv-2", email: "test2@example.com" };
      vi.mocked(invitationService.createInvitation).mockResolvedValueOnce(mockInvite as any);

      await memberController.inviteMember(req, res);

      expect(invitationService.createInvitation).toHaveBeenCalledWith({
        orgId: "org-200",
        email: "test2@example.com",
        role: undefined,
        hasPmAccess: undefined,
        hasHrmsAccess: undefined,
        hasHiringAccess: undefined,
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ data: mockInvite });
    });
  });

  describe("updateMemberSeats", () => {
    it("returns 400 if orgId or userId is missing", async () => {
      const req1: any = { body: { userId: "u1" }, userOrg: undefined };
      const res1 = createMockRes();
      await memberController.updateMemberSeats(req1, res1);
      expect(res1.status).toHaveBeenCalledWith(400);
      expect(res1.json).toHaveBeenCalledWith({ error: "orgId and userId are required" });

      const req2: any = { body: { orgId: "org-1" }, userOrg: undefined };
      const res2 = createMockRes();
      await memberController.updateMemberSeats(req2, res2);
      expect(res2.status).toHaveBeenCalledWith(400);
    });

    it("updates member seats successfully using req.userOrg", async () => {
      const req: any = {
        body: {
          userId: "u-10",
          hasPmAccess: true,
          hasHrmsAccess: true,
          hasHiringAccess: false,
        },
        userOrg: { organizationId: "org-100" },
      };
      const res = createMockRes();
      const mockUpdated = { id: "uo-1", userId: "u-10", hasPmAccess: true };
      vi.mocked(seatService.updateModuleAccess).mockResolvedValueOnce(mockUpdated as any);

      await memberController.updateMemberSeats(req, res);

      expect(seatService.updateModuleAccess).toHaveBeenCalledWith({
        userId: "u-10",
        orgId: "org-100",
        hasPmAccess: true,
        hasHrmsAccess: true,
        hasHiringAccess: false,
      });
      expect(res.json).toHaveBeenCalledWith({ data: mockUpdated });
    });

    it("updates member seats successfully using req.body.orgId", async () => {
      const req: any = {
        body: {
          orgId: "org-200",
          userId: "u-20",
          hasPmAccess: false,
        },
      };
      const res = createMockRes();
      const mockUpdated = { id: "uo-2", userId: "u-20" };
      vi.mocked(seatService.updateModuleAccess).mockResolvedValueOnce(mockUpdated as any);

      await memberController.updateMemberSeats(req, res);

      expect(seatService.updateModuleAccess).toHaveBeenCalledWith({
        userId: "u-20",
        orgId: "org-200",
        hasPmAccess: false,
        hasHrmsAccess: undefined,
        hasHiringAccess: undefined,
      });
      expect(res.json).toHaveBeenCalledWith({ data: mockUpdated });
    });
  });
});
