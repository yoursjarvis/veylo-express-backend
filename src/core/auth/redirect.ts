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

export function calculatePostLoginRedirect(
  session: VeyloSession,
  redirectToParam?: string
): string {
  const {
    slug,
    isPmEnabled,
    isHrmsEnabled,
    isHiringEnabled,
    hasPmAccess,
    hasHrmsAccess,
    hasHiringAccess,
  } = session.activeOrg;

  // 1. Session Expiry Recovery
  if (redirectToParam) {
    try {
      const url = new URL(redirectToParam);
      if (url.hostname.endsWith(".veylo.com") || url.hostname === "veylo.com") {
        return redirectToParam;
      }
    } catch {
      // invalid URL format, ignore
    }
  }

  // 2. Calculate accessible modules
  const accessible: string[] = [];
  if (isPmEnabled && hasPmAccess) accessible.push("pm");
  if (isHrmsEnabled && hasHrmsAccess) accessible.push("hrms");
  if (isHiringEnabled && hasHiringAccess) accessible.push("hiring");

  if (accessible.length === 0) return "https://veylo.com/no-access";
  if (accessible.length === 1) return `https://${slug}-${accessible[0]}.veylo.com`;

  return "https://veylo.com/apps";
}
