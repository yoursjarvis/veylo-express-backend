import { Router } from "express";

import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { portfolioController } from "@/modules/pm/controllers/portfolio.controller";

export const portfolioRoutes = Router();

portfolioRoutes.get(
  "/organizations/:organizationId/portfolios",
  requireAuth,
  requirePermission("portfolio:read", extractContext),
  portfolioController.getPortfolios,
);

portfolioRoutes.post(
  "/organizations/:organizationId/portfolios",
  requireAuth,
  requirePermission("portfolio:create", extractContext),
  portfolioController.createPortfolio,
);

portfolioRoutes.get(
  "/portfolios/:id",
  requireAuth,
  requirePermission("portfolio:read", extractContext),
  portfolioController.getPortfolio,
);

portfolioRoutes.patch(
  "/portfolios/:id",
  requireAuth,
  requirePermission("portfolio:update", extractContext),
  portfolioController.updatePortfolio,
);

portfolioRoutes.delete(
  "/portfolios/:id",
  requireAuth,
  requirePermission("portfolio:delete", extractContext),
  portfolioController.deletePortfolio,
);

portfolioRoutes.post(
  "/portfolios/:id/restore",
  requireAuth,
  requirePermission("portfolio:restore", extractContext),
  portfolioController.restorePortfolio,
);

portfolioRoutes.delete(
  "/portfolios/:id/force",
  requireAuth,
  requirePermission("portfolio:force-delete", extractContext),
  portfolioController.forceDeletePortfolio,
);
