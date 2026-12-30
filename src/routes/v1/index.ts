import { Router } from "express";

import { adminRouter } from "@/modules/admin/admin.router";
import { hiringRouter } from "@/modules/hiring/hiring.router";
import { hrmsRouter } from "@/modules/hrms/hrms.router";
import { pmRouter } from "@/modules/pm/pm.router";
import { authRoutes } from "@/routes/v1/auth.routes";
import { mediaRoutes } from "@/routes/v1/media.routes";
import { orgRoutes } from "@/routes/v1/org.routes";
import { rbacRoutes } from "@/routes/v1/rbac.routes";
import { searchRoutes } from "@/routes/v1/search.routes";

export const apiV1Routes = Router();

apiV1Routes.use("/auth", authRoutes);
apiV1Routes.use("/admin", adminRouter);
apiV1Routes.use("/pm", pmRouter);
apiV1Routes.use("/hrms", hrmsRouter);
apiV1Routes.use("/hiring", hiringRouter);
apiV1Routes.use("/media", mediaRoutes);
apiV1Routes.use("/org", orgRoutes);
apiV1Routes.use("/rbac", rbacRoutes);
apiV1Routes.use("/search", searchRoutes);

