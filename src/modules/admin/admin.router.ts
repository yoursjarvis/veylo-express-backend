import { Router } from "express";

import { orgRoutes } from "@/routes/v1/org.routes";
import { rbacRoutes } from "@/routes/v1/rbac.routes";

import { requireOrgAdmin } from "../../core/middleware/guards";

import { marketplaceController } from "./controllers/marketplace.controller";
import { memberController } from "./controllers/member.controller";
import { rbacController } from "./controllers/rbac.controller";
import { teamController } from "./controllers/team.controller";

export const adminRouter = Router();

adminRouter.use("/orgs/:orgSlug", requireOrgAdmin);

adminRouter.post("/orgs/:orgSlug/apps", (req, res, next) => {
  marketplaceController.updateAppSubscriptions(req, res).catch(next);
});

adminRouter.post("/orgs/:orgSlug/members/invite", (req, res, next) => {
  memberController.inviteMember(req, res).catch(next);
});

adminRouter.patch("/orgs/:orgSlug/members/seats", (req, res, next) => {
  memberController.updateMemberSeats(req, res).catch(next);
});

adminRouter.post("/orgs/:orgSlug/teams", (req, res, next) => {
  teamController.createTeam(req, res).catch(next);
});

adminRouter.get("/orgs/:orgSlug/teams", (req, res, next) => {
  teamController.getTeams(req, res).catch(next);
});

adminRouter.post("/orgs/:orgSlug/roles", rbacController.assignRole);

// Mounted organization & RBAC feature routes
adminRouter.use("/", orgRoutes);
adminRouter.use("/rbac", rbacRoutes);
