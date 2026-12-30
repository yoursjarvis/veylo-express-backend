import { Router } from "express";

import { PERMISSIONS } from "@/core/constants/permissions";
import { requirePermission, extractContext } from "@/core/middleware/rbac.middleware";
import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { portfolioController } from "@/modules/pm/controllers/portfolio.controller";

export const portfolioRoutes = Router();

portfolioRoutes.get(
  "/organizations/:organizationId/portfolios",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_READ, extractContext),
  portfolioController.getPortfolios,
);

portfolioRoutes.post(
  "/organizations/:organizationId/portfolios",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_CREATE, extractContext),
  portfolioController.createPortfolio,
);

portfolioRoutes.get(
  "/portfolios/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_READ, extractContext),
  portfolioController.getPortfolio,
);

portfolioRoutes.patch(
  "/portfolios/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_UPDATE, extractContext),
  portfolioController.updatePortfolio,
);

portfolioRoutes.delete(
  "/portfolios/:id",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_DELETE, extractContext),
  portfolioController.deletePortfolio,
);

portfolioRoutes.post(
  "/portfolios/:id/restore",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_RESTORE, extractContext),
  portfolioController.restorePortfolio,
);

portfolioRoutes.delete(
  "/portfolios/:id/force",
  requireAuth,
  requirePermission(PERMISSIONS.PM_PORTFOLIO_FORCE_DELETE, extractContext),
  portfolioController.forceDeletePortfolio,
);
