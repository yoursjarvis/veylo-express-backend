import prisma from "@/lib/prisma";
import { config } from "@/utils/config";

export interface VeyloActiveOrg {
  id: string;
  slug: string;
  role: "ORG_ADMIN" | "ORG_MEMBER" | "BILLING_ADMIN";
  isPmEnabled: boolean;
  isHrmsEnabled: boolean;
  isHiringEnabled: boolean;
  hasPmAccess: boolean;
  hasHrmsAccess: boolean;
  hasHiringAccess: boolean;
}

export interface VeyloSession {
  userId: string;
  email: string;
  activeOrg: VeyloActiveOrg;
  permissions: string[];
}

export interface RedirectOriginConfig {
  protocol: string;
  baseDomain: string;
  port: string;
}

function resolveOriginConfig(originHint?: string): RedirectOriginConfig {
  const candidates = [
    originHint,
    config("app.origins")?.[0],
    config("app.url"),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    try {
      const parsed = new URL(candidate);
      const hostname = parsed.hostname
        .replace(/^(app|api|www)\./, "");
      return {
        protocol: parsed.protocol,
        baseDomain: hostname || "veylo.com",
        port: parsed.port ? `:${parsed.port}` : "",
      };
    } catch {
      // try next candidate
    }
  }

  return {
    protocol: "https:",
    baseDomain: "veylo.com",
    port: "",
  };
}

function isAllowedRedirectHostname(hostname: string, baseDomain: string): boolean {
  const normalized = hostname.toLowerCase();
  const base = baseDomain.toLowerCase();
  return (
    normalized === base ||
    normalized.endsWith(`.${base}`) ||
    normalized === "veylo.com" ||
    normalized.endsWith(".veylo.com") ||
    normalized === "veylo.local" ||
    normalized.endsWith(".veylo.local") ||
    normalized === "veylo.test" ||
    normalized.endsWith(".veylo.test") ||
    normalized === "localhost" ||
    normalized.endsWith(".localhost")
  );
}

export function calculatePostLoginRedirect(
  session: VeyloSession,
  redirectToParam?: string,
  originHint?: string,
): string {
  const { protocol, baseDomain, port } = resolveOriginConfig(originHint);
  const mainHost = `app.${baseDomain}${port}`;

  const {
    slug,
    isPmEnabled,
    isHrmsEnabled,
    isHiringEnabled,
    hasPmAccess,
    hasHrmsAccess,
    hasHiringAccess,
  } = session.activeOrg;

  // 1. Session Expiry Recovery (allow safe relative paths or allowed tenant URLs)
  if (redirectToParam) {
    const trimmed = redirectToParam.trim();
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
      return `${protocol}//${mainHost}${trimmed}`;
    }
    try {
      const url = new URL(trimmed);
      if (isAllowedRedirectHostname(url.hostname, baseDomain)) {
        return trimmed;
      }
    } catch {
      // invalid URL format, fall through to smart redirect
    }
  }

  // 2. Calculate accessible modules using orgSlug.module.baseDomain format (matching proxy.ts)
  const accessible: Array<"pm" | "hrms" | "hiring"> = [];
  if (isPmEnabled && hasPmAccess) accessible.push("pm");
  if (isHrmsEnabled && hasHrmsAccess) accessible.push("hrms");
  if (isHiringEnabled && hasHiringAccess) accessible.push("hiring");

  if (accessible.length === 0) {
    return `${protocol}//${mainHost}/no-access`;
  }
  if (accessible.length === 1 && slug) {
    return `${protocol}//${slug}.${accessible[0]}.${baseDomain}${port}/dashboard`;
  }

  return `${protocol}//${mainHost}/apps`;
}

export async function resolvePostLoginRedirectForUser(
  userId: string,
  email: string,
  activeOrganizationId?: string | null,
  redirectToParam?: string,
  originHint?: string,
): Promise<string> {
  const { protocol, baseDomain, port } = resolveOriginConfig(originHint);
  const mainHost = `app.${baseDomain}${port}`;

  const membership = await prisma.userOrganization.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      ...(activeOrganizationId ? { organizationId: activeOrganizationId } : {}),
    },
    include: {
      organization: {
        select: {
          id: true,
          slug: true,
          isPmEnabled: true,
          isHrmsEnabled: true,
          isHiringEnabled: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  if (!membership?.organization) {
    if (redirectToParam && redirectToParam.startsWith("/") && !redirectToParam.startsWith("//")) {
      return `${protocol}//${mainHost}${redirectToParam}`;
    }
    return `${protocol}//${mainHost}/org-setup`;
  }

  const normalizedRole: VeyloActiveOrg["role"] =
    membership.role === "owner" ||
    membership.role === "admin" ||
    membership.role === "ORG_OWNER" ||
    membership.role === "ORG_ADMIN"
      ? "ORG_ADMIN"
      : membership.role === "BILLING_ADMIN"
        ? "BILLING_ADMIN"
        : "ORG_MEMBER";

  return calculatePostLoginRedirect(
    {
      userId,
      email,
      permissions: [],
      activeOrg: {
        id: membership.organization.id,
        slug: membership.organization.slug || "",
        role: normalizedRole,
        isPmEnabled: membership.organization.isPmEnabled,
        isHrmsEnabled: membership.organization.isHrmsEnabled,
        isHiringEnabled: membership.organization.isHiringEnabled,
        hasPmAccess: membership.hasPmAccess,
        hasHrmsAccess: membership.hasHrmsAccess,
        hasHiringAccess: membership.hasHiringAccess,
      },
    },
    redirectToParam,
    originHint,
  );
}
