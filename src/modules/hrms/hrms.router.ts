import { Router } from "express";

import { requireModuleAccess } from "../../core/middleware/moduleAccessGuard";

export const hrmsRouter = Router();

hrmsRouter.use(requireModuleAccess("hrms"));

hrmsRouter.get("/employees", (_req, res) => {
  res.json({ message: "HRMS Employees endpoint" });
});
