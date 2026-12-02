import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "../helpers/db";
import { portfolioController } from "@/modules/pm/controllers/portfolio.controller";
import { portfolioService } from "@/modules/pm/services/portfolio.service";
import { pmRbacAdapter } from "@/modules/pm/adapters/pm-rbac.adapter";
import * as projectAccessMiddleware from "@/core/middleware/project-access.middleware";
import { ForbiddenException, NotFoundException } from "@/utils/app-error";

vi.mock("@/core/middleware/async-handler.middleware", () => ({
  asyncHandler: (fn: any) => fn,
}));

vi.mock("@/modules/pm/services/portfolio.service", () => ({
  portfolioService: {
    getPortfolios: vi.fn(),
    getPortfolioById: vi.fn(),
    createPortfolio: vi.fn(),
    updatePortfolio: vi.fn(),
    deletePortfolio: vi.fn(),
    restorePortfolio: vi.fn(),
    forceDeletePortfolio: vi.fn(),
  },
}));

vi.mock("@/modules/pm/adapters/pm-rbac.adapter", () => ({
  pmRbacAdapter: {
    authorize: vi.fn(),
  },
}));

describe("PortfolioController", () => {
  const userId = "user-123";
  const activeOrgId = "org-123";
  const portfolioId = "port-123";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(projectAccessMiddleware, "resolveSession").mockResolvedValue({
      userId,
      activeOrgId,
    });
  });

  function createMockRes() {
    const res: any = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  }

  describe("getPortfolios", () => {
    it("throws ForbiddenException if user lacks portfolio:read permission", async () => {
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { organizationId: activeOrgId }, query: {} };
      const res = createMockRes();

      await expect(portfolioController.getPortfolios(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("fetches portfolios successfully with query flags", async () => {
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      const mockPortfolios = [{ id: "p1", name: "Portfolio 1" }];
      vi.mocked(portfolioService.getPortfolios).mockResolvedValueOnce(mockPortfolios as any);

      const req: any = {
        params: { organizationId: activeOrgId },
        query: { withTrashed: "true", onlyTrashed: "true" },
      };
      const res = createMockRes();

      await portfolioController.getPortfolios(req, res);

      expect(portfolioService.getPortfolios).toHaveBeenCalledWith(activeOrgId, {
        withTrashed: true,
        onlyTrashed: true,
      });
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockPortfolios,
        }),
      );
    });
  });

  describe("getPortfolio", () => {
    it("throws NotFoundException if portfolio does not exist", async () => {
      vi.mocked(portfolioService.getPortfolioById).mockResolvedValueOnce(null);
      const req: any = { params: { id: portfolioId }, query: {} };
      const res = createMockRes();

      await expect(portfolioController.getPortfolio(req, res)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ForbiddenException if user lacks permission", async () => {
      vi.mocked(portfolioService.getPortfolioById).mockResolvedValueOnce({ id: portfolioId } as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { id: portfolioId }, query: {} };
      const res = createMockRes();

      await expect(portfolioController.getPortfolio(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("fetches portfolio details successfully", async () => {
      const mockPortfolio = { id: portfolioId, name: "Alpha Portfolio" };
      vi.mocked(portfolioService.getPortfolioById).mockResolvedValueOnce(mockPortfolio as any);
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      const req: any = { params: { id: portfolioId }, query: { withTrashed: "false" } };
      const res = createMockRes();

      await portfolioController.getPortfolio(req, res);

      expect(portfolioService.getPortfolioById).toHaveBeenCalledWith(portfolioId, { withTrashed: false });
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockPortfolio,
        }),
      );
    });
  });

  describe("createPortfolio", () => {
    it("throws ForbiddenException if user lacks portfolio:create permission", async () => {
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { organizationId: activeOrgId }, body: { name: "New Portfolio" } };
      const res = createMockRes();

      await expect(portfolioController.createPortfolio(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("creates portfolio successfully", async () => {
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      const mockCreated = { id: "p-new", name: "New Portfolio" };
      vi.mocked(portfolioService.createPortfolio).mockResolvedValueOnce(mockCreated as any);

      const req: any = {
        params: { organizationId: activeOrgId },
        body: { name: "New Portfolio", description: "Desc" },
      };
      const res = createMockRes();

      await portfolioController.createPortfolio(req, res);

      expect(portfolioService.createPortfolio).toHaveBeenCalledWith(
        activeOrgId,
        userId,
        expect.objectContaining({ name: "New Portfolio" }),
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockCreated,
        }),
      );
    });
  });

  describe("updatePortfolio", () => {
    it("throws NotFoundException if portfolio not found", async () => {
      prismaMock.portfolio.findUnique.mockResolvedValueOnce(null);
      const req: any = { params: { id: portfolioId }, body: { name: "Updated" } };
      const res = createMockRes();

      await expect(portfolioController.updatePortfolio(req, res)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ForbiddenException if user lacks portfolio:update permission", async () => {
      prismaMock.portfolio.findUnique.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { id: portfolioId }, body: { name: "Updated" } };
      const res = createMockRes();

      await expect(portfolioController.updatePortfolio(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("updates portfolio successfully", async () => {
      prismaMock.portfolio.findUnique.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      const mockUpdated = { id: portfolioId, name: "Updated Name" };
      vi.mocked(portfolioService.updatePortfolio).mockResolvedValueOnce(mockUpdated as any);

      const req: any = { params: { id: portfolioId }, body: { name: "Updated Name" } };
      const res = createMockRes();

      await portfolioController.updatePortfolio(req, res);

      expect(portfolioService.updatePortfolio).toHaveBeenCalledWith(
        portfolioId,
        expect.objectContaining({ name: "Updated Name" }),
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockUpdated,
        }),
      );
    });
  });

  describe("deletePortfolio", () => {
    it("throws NotFoundException if portfolio not found", async () => {
      prismaMock.portfolio.findUnique.mockResolvedValueOnce(null);
      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await expect(portfolioController.deletePortfolio(req, res)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ForbiddenException if user lacks portfolio:delete permission", async () => {
      prismaMock.portfolio.findUnique.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await expect(portfolioController.deletePortfolio(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("soft deletes portfolio successfully", async () => {
      prismaMock.portfolio.findUnique.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(portfolioService.deletePortfolio).mockResolvedValueOnce(undefined as any);

      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await portfolioController.deletePortfolio(req, res);

      expect(portfolioService.deletePortfolio).toHaveBeenCalledWith(portfolioId);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "Portfolio soft-deleted successfully",
        }),
      );
    });
  });

  describe("restorePortfolio", () => {
    it("throws NotFoundException if portfolio not found", async () => {
      prismaMock.portfolio.findFirstWithTrashed.mockResolvedValueOnce(null);
      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await expect(portfolioController.restorePortfolio(req, res)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ForbiddenException if user lacks portfolio:restore permission", async () => {
      prismaMock.portfolio.findFirstWithTrashed.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await expect(portfolioController.restorePortfolio(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("restores portfolio successfully", async () => {
      prismaMock.portfolio.findFirstWithTrashed.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      const mockRestored = { id: portfolioId, deletedAt: null };
      vi.mocked(portfolioService.restorePortfolio).mockResolvedValueOnce(mockRestored as any);

      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await portfolioController.restorePortfolio(req, res);

      expect(portfolioService.restorePortfolio).toHaveBeenCalledWith(portfolioId);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockRestored,
        }),
      );
    });
  });

  describe("forceDeletePortfolio", () => {
    it("throws NotFoundException if portfolio not found", async () => {
      prismaMock.portfolio.findFirstWithTrashed.mockResolvedValueOnce(null);
      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await expect(portfolioController.forceDeletePortfolio(req, res)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ForbiddenException if user lacks portfolio:force-delete permission", async () => {
      prismaMock.portfolio.findFirstWithTrashed.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(false);
      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await expect(portfolioController.forceDeletePortfolio(req, res)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("force deletes portfolio successfully", async () => {
      prismaMock.portfolio.findFirstWithTrashed.mockResolvedValueOnce({ id: portfolioId });
      vi.mocked(pmRbacAdapter.authorize).mockResolvedValueOnce(true);
      vi.mocked(portfolioService.forceDeletePortfolio).mockResolvedValueOnce(undefined as any);

      const req: any = { params: { id: portfolioId } };
      const res = createMockRes();

      await portfolioController.forceDeletePortfolio(req, res);

      expect(portfolioService.forceDeletePortfolio).toHaveBeenCalledWith(portfolioId);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "Portfolio permanently deleted successfully",
        }),
      );
    });
  });
});
