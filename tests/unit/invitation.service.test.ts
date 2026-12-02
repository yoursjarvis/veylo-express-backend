import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock } from "../helpers/db";
import { invitationService } from "@/modules/admin/services/invitation.service";

describe("InvitationService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createInvitation", () => {
    it("creates an invitation with defaults when optional fields not provided", async () => {
      const mockCreated = { id: "inv-1", orgId: "org-1", email: "user@example.com", role: "ORG_MEMBER", hasPmAccess: true, hasHrmsAccess: false, hasHiringAccess: false };
      prismaMock.organizationInvitation.create.mockResolvedValueOnce(mockCreated as any);

      const result = await invitationService.createInvitation({
        orgId: "org-1",
        email: "user@example.com",
      });

      expect(prismaMock.organizationInvitation.create).toHaveBeenCalledWith({
        data: {
          orgId: "org-1",
          email: "user@example.com",
          role: "ORG_MEMBER",
          hasPmAccess: true,
          hasHrmsAccess: false,
          hasHiringAccess: false,
          token: expect.any(String),
          expiresAt: expect.any(Date),
        },
      });
      expect(result).toEqual(mockCreated);
    });

    it("creates an invitation with explicit custom role and access flags", async () => {
      const mockCreated = { id: "inv-2", orgId: "org-2", email: "admin@example.com", role: "ADMIN", hasPmAccess: false, hasHrmsAccess: true, hasHiringAccess: true };
      prismaMock.organizationInvitation.create.mockResolvedValueOnce(mockCreated as any);

      const result = await invitationService.createInvitation({
        orgId: "org-2",
        email: "admin@example.com",
        role: "ADMIN",
        hasPmAccess: false,
        hasHrmsAccess: true,
        hasHiringAccess: true,
      });

      expect(prismaMock.organizationInvitation.create).toHaveBeenCalledWith({
        data: {
          orgId: "org-2",
          email: "admin@example.com",
          role: "ADMIN",
          hasPmAccess: false,
          hasHrmsAccess: true,
          hasHiringAccess: true,
          token: expect.any(String),
          expiresAt: expect.any(Date),
        },
      });
      expect(result).toEqual(mockCreated);
    });
  });

  describe("getInvitations", () => {
    it("fetches invitations for an organization ordered by createdAt desc", async () => {
      const mockList = [{ id: "inv-1" }, { id: "inv-2" }];
      prismaMock.organizationInvitation.findMany.mockResolvedValueOnce(mockList as any);

      const result = await invitationService.getInvitations("org-1");

      expect(prismaMock.organizationInvitation.findMany).toHaveBeenCalledWith({
        where: { orgId: "org-1" },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toEqual(mockList);
    });
  });

  describe("cancelInvitation", () => {
    it("deletes the invitation by id", async () => {
      const mockDeleted = { id: "inv-1" };
      prismaMock.organizationInvitation.delete.mockResolvedValueOnce(mockDeleted as any);

      const result = await invitationService.cancelInvitation("inv-1");

      expect(prismaMock.organizationInvitation.delete).toHaveBeenCalledWith({
        where: { id: "inv-1" },
      });
      expect(result).toEqual(mockDeleted);
    });
  });
});
