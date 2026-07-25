import { Router } from "express";

import { docRoutes } from "@/routes/v1/doc.routes";
import { objectiveRoutes } from "@/routes/v1/objective.routes";
import { portfolioRoutes } from "@/routes/v1/portfolio.routes";
import { projectRoutes } from "@/routes/v1/project.routes";
import { taskRoutes } from "@/routes/v1/task.routes";

import { requireModuleAccess } from "../../core/middleware/moduleAccessGuard";

import { projectController } from "./controllers/project.controller";
import { pmRoadmapController } from "./controllers/roadmap.controller";
import { taskController } from "./controllers/task.controller";

export const pmRouter = Router();

// Entitlement Guard for PM module
pmRouter.use(requireModuleAccess("pm"));

// Modular PM routes
pmRouter.post("/projects", projectController.createProject);
pmRouter.get("/projects", projectController.getProjects);
pmRouter.get("/projects/:projectId", projectController.getProject);
pmRouter.post("/tasks", taskController.createTask);
pmRouter.get("/projects/:projectId/tasks", taskController.getTasks);
pmRouter.get("/roadmap", (req, res, next) => {
  pmRoadmapController.getRoadmap(req, res).catch(next);
});

// Mounted domain features (Docs, Tasks, Projects, Portfolios, Objectives)
pmRouter.use("/", projectRoutes);
pmRouter.use("/", taskRoutes);
pmRouter.use("/", docRoutes);
pmRouter.use("/", objectiveRoutes);
pmRouter.use("/", portfolioRoutes);
