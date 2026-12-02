import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock } from "../helpers/db";
import { seatService } from "@/modules/admin/services/seat.service";

describe("SeatService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("updateModuleAccess", () => {
    it("updates userOrganization module access with provided fields", async () => {
      const mockResult = { id: "uo-1", userId: "u1", organizationId: "org-1", hasPmAccess: true, hasHrmsAccess: false, hasHiringAccess: true };
      prismaMock.userOrganization.update.mockResolvedValueOnce(mockResult as any);

      const result = await seatService.updateModuleAccess({
        userId: "u1",
        orgId: "org-1",
        hasPmAccess: true,
        hasHrmsAccess: false,
        hasHiringAccess: true,
      });

      expect(prismaMock.userOrganization.update).toHaveBeenCalledWith({
        where: {
          userId_organizationId: {
            userId: "u1",
            organizationId: "org-1",
          },
        },
        data: {
          hasPmAccess: true,
          hasHrmsAccess: false,
          hasHiringAccess: true,
        },
      });
      expect(result).toEqual(mockResult);
    });

    it("updates only defined fields", async () => {
      const mockResult = { id: "uo-2", userId: "u2", organizationId: "org-2", hasPmAccess: true };
      prismaMock.userOrganization.update.mockResolvedValueOnce(mockResult as any);

      const result = await seatService.updateModuleAccess({
        userId: "u2",
        orgId: "org-2",
        hasPmAccess: true,
      });

      expect(prismaMock.userOrganization.update).toHaveBeenCalledWith({
        where: {
          userId_organizationId: {
            userId: "u2",
            organizationId: "org-2",
          },
        },
        data: {
          hasPmAccess: true,
        },
      });
      expect(result).toEqual(mockResult);
    });
  });

  describe("updateModuleEnablement", () => {
    it("updates organization module enablement with all fields", async () => {
      const mockResult = { id: "org-1", isPmEnabled: true, isHrmsEnabled: true, isHiringEnabled: false };
      prismaMock.organization.update.mockResolvedValueOnce(mockResult as any);

      const result = await seatService.updateModuleEnablement({
        orgId: "org-1",
        isPmEnabled: true,
        isHrmsEnabled: true,
        isHiringEnabled: false,
      });

      expect(prismaMock.organization.update).toHaveBeenCalledWith({
        where: { id: "org-1" },
        data: {
          isPmEnabled: true,
          isHrmsEnabled: true,
          isHiringEnabled: false,
        },
      });
      expect(result).toEqual(mockResult);
    });

    it("updates only defined enablement fields", async () => {
      const mockResult = { id: "org-2", isHiringEnabled: true };
      prismaMock.organization.update.mockResolvedValueOnce(mockResult as any);

      const result = await seatService.updateModuleEnablement({
        orgId: "org-2",
        isHiringEnabled: true,
      });

      expect(prismaMock.organization.update).toHaveBeenCalledWith({
        where: { id: "org-2" },
        data: {
          isHiringEnabled: true,
        },
      });
      expect(result).toEqual(mockResult);
    });
  });
});
