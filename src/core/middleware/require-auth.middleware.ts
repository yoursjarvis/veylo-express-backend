import type { NextFunction, Request, Response } from "express";

import { auth } from "@/lib/auth/auth";
import { betterAuthHeaders } from "@/lib/auth/node-headers";
import { forwardSetCookie } from "@/lib/auth/set-cookie";
import prisma from "@/lib/prisma";
import { authRepository } from "@/modules/auth/repositories/auth.repository";
import { UnauthorizedException } from "@/utils/app-error";
import { getUserPermissionsVersion } from "@/utils/permissions-cache";

function extractSessionTokens(req: Request): string[] {
  const tokens = new Set<string>();

  // 1. Authorization header (Bearer token)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const raw = authHeader.slice(7).trim();
    if (raw) {
      tokens.add(raw);
      if (raw.includes(".")) tokens.add(raw.split(".")[0]);
    }
  }

  // 2. Custom header (x-session-token)
  const customHeader = req.headers["x-session-token"] as string | undefined;
  if (customHeader && customHeader.trim()) {
    const raw = customHeader.trim();
    tokens.add(raw);
    if (raw.includes(".")) tokens.add(raw.split(".")[0]);
  }

  // 3. Query string token (for testing or direct link access)
  if (typeof req.query?.token === "string" && req.query.token.trim()) {
    const raw = req.query.token.trim();
    tokens.add(raw);
    if (raw.includes(".")) tokens.add(raw.split(".")[0]);
  }

  // 4. Cookies
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const cookiePairs = cookieHeader.split(";").map((c) => c.trim());
    for (const pair of cookiePairs) {
      const eqIdx = pair.indexOf("=");
      if (eqIdx !== -1) {
        const key = pair.slice(0, eqIdx).trim();
        let val = pair.slice(eqIdx + 1).trim();
        val = val.replace(/^"|"$/g, "");
        val = val.replace(/^s%3A|^s:/i, "");
        if (
          key.includes("session_token") ||
          key.includes("session-token") ||
          key.includes("better-auth") ||
          key.includes("session") ||
          key === "token"
        ) {
          try {
            const decoded = decodeURIComponent(val);
            tokens.add(decoded.split(".")[0]);
            tokens.add(decoded);
          } catch {
            // Malformed URI component; fall back to raw token
          }
          tokens.add(val.split(".")[0]);
          tokens.add(val);
        }
      }
    }
  }

  return Array.from(tokens).filter(Boolean);
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    type AuthSessionUser = {
      id: string;
      email: string;
      name: string;
      role?: string | null;
    };
    type AuthSessionRecord = {
      token?: string;
    };

    const headers = betterAuthHeaders(req);
    const result: {
      headers: Headers;
      response: { user: AuthSessionUser; session: AuthSessionRecord } | null;
    } = (await auth.api
      .getSession({
        headers,
        returnHeaders: true,
      })
      .catch(() => ({ headers: new Headers(), response: null }))) as {
      headers: Headers;
      response: { user: AuthSessionUser; session: AuthSessionRecord } | null;
    };

    if (result.headers) {
      forwardSetCookie(res, result.headers);
    }

    let user = result.response?.user;
    let session = result.response?.session;

    if (!user || !session) {
      const candidateTokens = extractSessionTokens(req);
      for (const token of candidateTokens) {
        const dbSession = await prisma.session.findFirst({
          where: {
            OR: [
              { token },
              { token: { startsWith: token } },
              { id: token.length === 36 ? token : undefined },
            ],
            expiresAt: { gt: new Date() },
            revokedAt: null,
          },
          include: { user: true },
        });

        if (dbSession && dbSession.user && !dbSession.user.deletedAt && dbSession.user.isActive) {
          session = { token: dbSession.token };
          user = {
            id: dbSession.user.id,
            email: dbSession.user.email,
            name: dbSession.user.name,
            role: dbSession.user.role,
          };
          break;
        }
      }
    }

    if (!user || !session) {
      throw new UnauthorizedException();
    }

    req.auth = {
      user: user as unknown as NonNullable<Express.Request["auth"]>["user"],
      session: session as unknown as NonNullable<Express.Request["auth"]>["session"],
    };
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role ?? undefined,
    };

    // Attach permissions version header for frontend cache invalidation
    try {
      const version = await getUserPermissionsVersion(String(req.auth.user.id));
      res.setHeader("x-permissions-version", version);
    } catch {
      // Ignore redis errors here so auth still works
    }

    const sessionToken = session?.token || result.response?.session?.token;
    if (sessionToken) {
      await authRepository.updateSessionMetadataByToken(sessionToken, {
        lastActiveAt: new Date(),
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}
