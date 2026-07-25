import { Router } from "express";

import { requireModuleAccess } from "../../core/middleware/moduleAccessGuard";

export const hiringRouter = Router();

hiringRouter.use(requireModuleAccess("hiring"));

hiringRouter.get("/jobs", (_req, res) => {
  res.json({ message: "Hiring Jobs endpoint" });
});
