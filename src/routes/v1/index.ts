import { Router } from "express";

import { adminRouter } from "@/modules/admin/admin.router";
import { hiringRouter } from "@/modules/hiring/hiring.router";
import { hrmsRouter } from "@/modules/hrms/hrms.router";
import { pmRouter } from "@/modules/pm/pm.router";
import { authRoutes } from "@/routes/v1/auth.routes";
import { docRoutes } from "@/routes/v1/doc.routes";
import { mediaRoutes } from "@/routes/v1/media.routes";
import { objectiveRoutes } from "@/routes/v1/objective.routes";
import { orgRoutes } from "@/routes/v1/org.routes";
import { portfolioRoutes } from "@/routes/v1/portfolio.routes";
import { projectRoutes } from "@/routes/v1/project.routes";
import { rbacRoutes } from "@/routes/v1/rbac.routes";
import { searchRoutes } from "@/routes/v1/search.routes";
import { taskRoutes } from "@/routes/v1/task.routes";
import { workspaceRoutes } from "@/routes/v1/workspace.routes";

export const apiV1Routes = Router();

apiV1Routes.use("/auth", authRoutes);
apiV1Routes.use("/admin", adminRouter);
apiV1Routes.use("/pm", pmRouter);
apiV1Routes.use("/hrms", hrmsRouter);
apiV1Routes.use("/hiring", hiringRouter);
apiV1Routes.use("/media", mediaRoutes);
apiV1Routes.use("/org", orgRoutes);
apiV1Routes.use("/workspaces", workspaceRoutes);
apiV1Routes.use("/", projectRoutes);
apiV1Routes.use("/", docRoutes);
apiV1Routes.use("/", taskRoutes);
apiV1Routes.use("/rbac", rbacRoutes);
apiV1Routes.use("/", objectiveRoutes);
apiV1Routes.use("/", portfolioRoutes);
apiV1Routes.use("/search", searchRoutes);
