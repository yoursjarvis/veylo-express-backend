import { NextFunction, Request, Response } from "express";

import { auth } from "@/lib/auth/auth";
import { betterAuthHeaders } from "@/lib/auth/node-headers";
import prisma from "@/lib/prisma";
import { rbacService } from "@/modules/admin/services/rbac.service";

export interface RbacContext {
  organizationId?: string;
  projectId?: string;
  taskId?: string;
  sprintId?: string;
  epicId?: string;
  milestoneId?: string;
  statusId?: string;
  labelId?: string;
  customFieldId?: string;
  docId?: string;
  portfolioId?: string;
  objectiveId?: string;
  workLogId?: string;
  commentId?: string;
  [key: string]: unknown;
}

export type ContextExtractor = (
  req: Request,
) => RbacContext | Promise<RbacContext>;

export const extractContext: ContextExtractor = (req: Request): RbacContext => {
  const path = req.originalUrl || req.baseUrl + req.path || "";
  const params = req.params || {};

  let organizationId = (params.organizationId || params.orgId || params.orgSlug) as string | undefined;
  let projectId = params.projectId as string | undefined;
  let taskId = params.taskId as string | undefined;
  let sprintId = params.sprintId as string | undefined;
  let epicId = params.epicId as string | undefined;
  let milestoneId = params.milestoneId as string | undefined;
  let statusId = params.statusId as string | undefined;
  let labelId = params.labelId as string | undefined;
  let customFieldId = params.customFieldId as string | undefined;
  let docId = params.docId as string | undefined;
  let portfolioId = params.portfolioId as string | undefined;
  let objectiveId = params.objectiveId as string | undefined;
  let workLogId = params.workLogId as string | undefined;
  let commentId = params.commentId as string | undefined;

  if (params.id) {
    const idVal = params.id as string;
    if (path.includes("/organizations/") || path.includes("/org/")) {
      organizationId = idVal;
    } else if (path.includes("/projects/")) {
      projectId = idVal;
    } else if (path.includes("/tasks/")) {
      taskId = idVal;
    } else if (path.includes("/sprints/")) {
      sprintId = idVal;
    } else if (path.includes("/epics/")) {
      epicId = idVal;
    } else if (path.includes("/milestones/")) {
      milestoneId = idVal;
    } else if (path.includes("/statuses/")) {
      statusId = idVal;
    } else if (path.includes("/labels/")) {
      labelId = idVal;
    } else if (path.includes("/custom-fields/")) {
      customFieldId = idVal;
    } else if (path.includes("/docs/")) {
      docId = idVal;
    } else if (path.includes("/portfolios/")) {
      portfolioId = idVal;
    } else if (path.includes("/objectives/")) {
      objectiveId = idVal;
    } else if (path.includes("/work-logs/")) {
      workLogId = idVal;
    } else if (path.includes("/comments/")) {
      commentId = idVal;
    }
  }

  return {
    organizationId,
    projectId,
    taskId,
    sprintId,
    epicId,
    milestoneId,
    statusId,
    labelId,
    customFieldId,
    docId,
    portfolioId,
    objectiveId,
    workLogId,
    commentId,
  };
};

export async function resolveTenantOrgId(
  req: Request,
  activeOrgId?: string,
  userId?: string,
): Promise<string | undefined> {
  if (activeOrgId && typeof activeOrgId === "string") {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(activeOrgId);
    if (isUuid) return activeOrgId;

    try {
      const org = await prisma.organization?.findFirst?.({
        where: {
          deletedAt: null,
          slug: activeOrgId,
        },
        select: { id: true },
      });
      if (org) return org.id;
    } catch {}

    return activeOrgId;
  }

  const rawParamSlug = req.params?.orgSlug || req.params?.orgId;
  const paramSlug = (Array.isArray(rawParamSlug) ? rawParamSlug[0] : rawParamSlug) as string | undefined;
  if (paramSlug && typeof paramSlug === "string") {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(paramSlug);
    const org = await prisma.organization.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { slug: paramSlug },
          ...(isUuid ? [{ id: paramSlug }] : []),
        ],
      },
      select: { id: true },
    });
    if (org) return org.id;
  }

  const rawTenantSlug = (req.headers?.["x-tenant-slug"] as string) || req.headers?.host?.split(".")[0];
  const tenantSlug = (Array.isArray(rawTenantSlug) ? rawTenantSlug[0] : rawTenantSlug) as string | undefined;

  if (
    tenantSlug &&
    typeof tenantSlug === "string" &&
    tenantSlug !== "localhost" &&
    tenantSlug !== "app" &&
    tenantSlug !== "veylo" &&
    tenantSlug !== "127"
  ) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantSlug);
    const org = await prisma.organization.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { slug: tenantSlug },
          ...(isUuid ? [{ id: tenantSlug }] : []),
        ],
      },
      select: { id: true },
    });
    if (org) return org.id;
  }

  if (userId) {
    const userOrg = await prisma.organization.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { ownerId: userId },
          { userOrgs: { some: { userId } } },
          { userRoleAssignments: { some: { userId } } },
        ],
      },
      select: { id: true },
    });
    if (userOrg) return userOrg.id;
  }

  return undefined;
}

export const requirePermission = (
  requiredPermission: string,
  contextExtractor: ContextExtractor = extractContext,
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      let user = req.auth?.user;
      let session = req.auth?.session;

      if (!user) {
        const sessionResult = await auth.api.getSession({
          headers: betterAuthHeaders(req),
        });
        if (sessionResult?.user) {
          user = sessionResult.user as any;
          session = sessionResult.session as any;
        }
      }

      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = String(user.id);
      const userContext = await contextExtractor(req);
      const activeOrganizationId = (
        session as { activeOrganizationId?: string }
      )?.activeOrganizationId;

      const resolvedOrgId = await resolveTenantOrgId(
        req,
        (userContext.organizationId || activeOrganizationId) as string | undefined,
        userId,
      );

      const context: RbacContext = {
        ...userContext,
        organizationId: resolvedOrgId,
        projectId: userContext.projectId as string | undefined,
        taskId: userContext.taskId as string | undefined,
        sprintId: userContext.sprintId as string | undefined,
        epicId: userContext.epicId as string | undefined,
        milestoneId: userContext.milestoneId as string | undefined,
        statusId: userContext.statusId as string | undefined,
        labelId: userContext.labelId as string | undefined,
        customFieldId: userContext.customFieldId as string | undefined,
        docId: userContext.docId as string | undefined,
        portfolioId: userContext.portfolioId as string | undefined,
        objectiveId: userContext.objectiveId as string | undefined,
        workLogId: userContext.workLogId as string | undefined,
        commentId: userContext.commentId as string | undefined,
      };

      const hasPermission = await rbacService.authorize(
        userId,
        requiredPermission,
        context,
      );

      if (!hasPermission) {
        return res.status(403).json({
          message: `Forbidden: You do not have the required permissions (${requiredPermission}).`,
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const rbacResolver = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    let user = req.auth?.user;
    let session = req.auth?.session;

    if (!user) {
      const sessionResult = await auth.api.getSession({
        headers: betterAuthHeaders(req),
      });
      if (sessionResult?.user) {
        user = sessionResult.user as any;
        session = sessionResult.session as any;
      }
    }

    if (!user) {
      return next(); // Let requireAuth handle it
    }

    const userId = String(user.id);
    const activeOrganizationId = (
      session as unknown as { activeOrganizationId?: string }
    )?.activeOrganizationId;

    // Extract context from URL
    const projectIdMatch = req.path.match(/\/projects\/([^/]+)/);
    const taskIdMatch = req.path.match(/\/tasks\/([^/]+)/);
    const organizationIdMatch = req.path.match(/\/organizations\/([^/]+)/);

    const explicitOrgId = activeOrganizationId || (organizationIdMatch ? organizationIdMatch[1] : undefined);
    const resolvedOrgId = await resolveTenantOrgId(req, explicitOrgId, userId);

    const context = {
      organizationId: resolvedOrgId,
      projectId: projectIdMatch ? projectIdMatch[1] : undefined,
      taskId: taskIdMatch ? taskIdMatch[1] : undefined,
    };

    // Now map route + method to requiredPermission
    const reqPerm = mapRouteToPermission(req.method, req.path);
    if (!reqPerm) {
      return next(); // No permission required or not mapped
    }

    const hasPermission = await rbacService.authorize(
      userId,
      reqPerm,
      context,
    );

    if (!hasPermission) {
      return res.status(403).json({
        message: `Forbidden: You do not have the required permissions (${reqPerm}).`,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

function mapRouteToPermission(method: string, path: string): string | null {
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return null;

  let resource = parts[0];
  if (resource.endsWith("s") && resource !== "status") {
    resource = resource.slice(0, -1);
  }

  if (parts.includes("members")) {
    if (parts[0] === "projects") {
      resource = "project-member";
      if (method === "POST") return `${resource}:invite-member`;
      if (method === "DELETE") return `${resource}:remove-member`;
    }
  } else if (parts.includes("vault") || parts.includes("vaults")) {
    resource = "project-vault";
  } else if (parts.includes("custom-fields")) {
    resource = "project-custom-field";
  } else if (parts.includes("statuses")) {
    resource = "project-status";
  } else if (parts.includes("labels")) {
    resource = "project-label";
  } else if (parts.includes("webhooks")) {
    resource = "project-webhook";
  } else if (parts.includes("automations")) {
    resource = "project-automation";
  } else if (parts.includes("epics")) {
    resource = "project-epic";
  } else if (parts.includes("milestones")) {
    resource = "project-milestone";
  } else if (parts.includes("docs")) {
    resource = "project-doc";
    if (method === "GET") return `${resource}:view`;
  } else if (parts.includes("comments")) {
    if (method === "POST" || method === "PUT" || method === "PATCH")
      return `task:comment`;
    if (method === "DELETE") return `task:delete-own-comment`;
  }

  let action = "read";
  switch (method.toUpperCase()) {
    case "GET":
      action = "read";
      break;
    case "POST":
      action = "create";
      break;
    case "PUT":
    case "PATCH":
      action = "update";
      break;
    case "DELETE":
      action = "delete";
      break;
  }

  const lastPart = parts[parts.length - 1];
  if (lastPart === "restore") action = "restore";
  if (lastPart === "force" || lastPart === "force-delete")
    action = "force-delete";

  return `${resource}:${action}`;
}
