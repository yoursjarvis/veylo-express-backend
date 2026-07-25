import { Router } from "express";

import { requireAuth } from "@/core/middleware/require-auth.middleware";
import { searchController } from "@/modules/core/controllers/search.controller";

export const searchRoutes = Router();

searchRoutes.get("/", requireAuth, searchController.globalSearch);
