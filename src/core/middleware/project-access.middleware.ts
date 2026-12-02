import type { Request } from "express";

import { auth } from "@/lib/auth/auth";
import { betterAuthHeaders } from "@/lib/auth/node-headers";
import prisma from "@/lib/prisma";
import {
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from "@/utils/app-error";

export interface ProjectAccessContext {
  activeOrgId: string;
  userId: string;
  project: {
    id: string;
    title: string;
    description: string | null;
    icon: string | null;
    template: string;
    teamMode: string;
    organizationId: string;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  };
}

export interface OrgAdminContext {
  activeOrgId: string;
  userId: string;
}
export type WorkspaceAdminContext = OrgAdminContext;

/**
 * Resolves the current session and returns { activeOrgId, userId }.
 * Throws UnauthorizedException or BadRequestException on failure.
 */
export async function resolveSession(
  req: Request,
): Promise<{ activeOrgId: string; userId: string }> {
  const { resolveTenantOrgId } = await import("@/core/middleware/rbac.middleware");

  let sessionUser = req.auth?.user;
  let sessionData = req.auth?.session;

  if (!sessionUser || !sessionData) {
    const session = await auth.api.getSession({
      headers: betterAuthHeaders(req),
    }).catch(() => null);

    if (session?.user && session?.session) {
      sessionUser = session.user as any;
      sessionData = session.session as any;
    }
  }

  if (!sessionUser || !sessionData) {
    throw new UnauthorizedException();
  }

  const userId = String(sessionUser.id);
  const paramOrg = req.params?.orgSlug || req.params?.orgId || req.params?.organizationId;
  let activeOrgId = (sessionData as Record<string, unknown>)?.activeOrganizationId as string | undefined;

  activeOrgId = await resolveTenantOrgId(req, (paramOrg || activeOrgId) as string | undefined, userId);

  if (activeOrgId && sessionData.id) {
    void prisma.session?.update?.({
      where: { id: String(sessionData.id) },
      data: { activeOrganizationId: activeOrgId },
    })?.catch?.(() => {});
  }

  if (!activeOrgId) {
    throw new BadRequestException("No active organization found");
  }

  return { activeOrgId, userId };
}

/**
 * Verifies the caller is an Org Owner/Admin.
 * Used for operations that require elevated organization-level permissions.
 */
export async function verifyOrgAdmin(
  req: Request,
  organizationId: string,
  requiredPermission: string = "organization:update",
): Promise<OrgAdminContext> {
  const { activeOrgId, userId } = await resolveSession(req);
  const { rbacService } = await import("@/modules/admin/services/rbac.service");

  const isAllowed = await rbacService.authorize(userId, requiredPermission, {
    organizationId: activeOrgId,
  });

  if (!isAllowed) {
    throw new ForbiddenException(
      `Forbidden: You lack the required permission (${requiredPermission})`,
    );
  }

  return { activeOrgId, userId };
}

export const verifyWorkspaceAdmin = verifyOrgAdmin;

export async function verifyProjectAccess(
  req: Request,
  projectId: string,
  requiredPermission: string = "project:read",
): Promise<ProjectAccessContext> {
  const { activeOrgId, userId } = await resolveSession(req);

  const project = await prisma.pMProject.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    throw new NotFoundException("PMProject not found");
  }

  const { rbacService } = await import("@/modules/admin/services/rbac.service");
  const isAllowed = await rbacService.authorize(userId, requiredPermission, {
    organizationId: activeOrgId,
    projectId,
  });

  if (!isAllowed) {
    throw new ForbiddenException(
      `Forbidden: You lack the required permission (${requiredPermission})`,
    );
  }

  return { activeOrgId, userId, project };
}

export async function verifyProjectAdmin(
  req: Request,
  projectId: string,
  requiredPermission: string = "project:update",
): Promise<ProjectAccessContext> {
  const project = await prisma.pMProject.findUniqueWithTrashed({
    where: { id: projectId },
  });

  if (!project) {
    throw new NotFoundException("PMProject not found");
  }

  const { activeOrgId, userId } = await resolveSession(req);
  const { rbacService } = await import("@/modules/admin/services/rbac.service");

  const isAllowed = await rbacService.authorize(userId, requiredPermission, {
    organizationId: activeOrgId,
    projectId,
  });

  if (!isAllowed) {
    throw new ForbiddenException(
      `Forbidden: You lack the required permission (${requiredPermission})`,
    );
  }

  return { activeOrgId, userId, project };
}
