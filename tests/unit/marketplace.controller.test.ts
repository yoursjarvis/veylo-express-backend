import { describe, it, expect, vi, beforeEach } from "vitest";
import { marketplaceController } from "@/modules/admin/controllers/marketplace.controller";
import { seatService } from "@/modules/admin/services/seat.service";

vi.mock("@/modules/admin/services/seat.service", () => ({
  seatService: {
    updateModuleEnablement: vi.fn(),
  },
}));

describe("MarketplaceController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function createMockRes() {
    const res: any = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  }

  it("returns 400 if organization ID is missing", async () => {
    const req: any = { body: {}, userOrg: undefined };
    const res = createMockRes();

    await marketplaceController.updateAppSubscriptions(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Organization ID is required" });
  });

  it("updates app subscriptions with explicit orgId in body", async () => {
    const req: any = {
      body: {
        orgId: "org-123",
        isPmEnabled: true,
        isHrmsEnabled: false,
        isHiringEnabled: true,
      },
    };
    const res = createMockRes();
    const mockUpdated = { id: "org-123", isPmEnabled: true, isHrmsEnabled: false, isHiringEnabled: true };
    vi.mocked(seatService.updateModuleEnablement).mockResolvedValueOnce(mockUpdated as any);

    await marketplaceController.updateAppSubscriptions(req, res);

    expect(seatService.updateModuleEnablement).toHaveBeenCalledWith({
      orgId: "org-123",
      isPmEnabled: true,
      isHrmsEnabled: false,
      isHiringEnabled: true,
    });
    expect(res.json).toHaveBeenCalledWith({ data: mockUpdated });
  });

  it("updates app subscriptions using req.userOrg fallback", async () => {
    const req: any = {
      body: {
        isPmEnabled: true,
      },
      userOrg: {
        organizationId: "org-fallback-123",
      },
    };
    const res = createMockRes();
    const mockUpdated = { id: "org-fallback-123", isPmEnabled: true };
    vi.mocked(seatService.updateModuleEnablement).mockResolvedValueOnce(mockUpdated as any);

    await marketplaceController.updateAppSubscriptions(req, res);

    expect(seatService.updateModuleEnablement).toHaveBeenCalledWith({
      orgId: "org-fallback-123",
      isPmEnabled: true,
      isHrmsEnabled: undefined,
      isHiringEnabled: undefined,
    });
    expect(res.json).toHaveBeenCalledWith({ data: mockUpdated });
  });
});
