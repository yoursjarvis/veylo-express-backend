import { fromNodeHeaders } from "better-auth/node";
import type { Request } from "express";

export function betterAuthHeaders(req: Request): Headers {
  const headers = fromNodeHeaders(req.headers || {});

  // If authorization header is missing, check x-session-token or query token
  if (!headers.get("authorization")) {
    const customToken = req.headers?.["x-session-token"] as string | undefined;
    const queryToken = typeof req.query?.token === "string" ? req.query.token : undefined;
    const token = customToken || queryToken;
    if (token && typeof token === "string" && token.trim()) {
      headers.set("authorization", `Bearer ${token.trim()}`);
    }
  }

  // Ensure cookie header includes both prefixed and non-prefixed session tokens
  const cookieHeader = req.headers?.cookie;
  if (cookieHeader && typeof cookieHeader === "string") {
    let newCookie = cookieHeader;
    const hasSecure = cookieHeader.includes("__Secure-better-auth.session_token=");
    const hasNormal = cookieHeader.includes("better-auth.session_token=");

    if (hasNormal && !hasSecure) {
      const match = cookieHeader.match(/better-auth\.session_token=([^;]+)/);
      if (match) {
        newCookie += `; __Secure-better-auth.session_token=${match[1]}`;
      }
    } else if (hasSecure && !hasNormal) {
      const match = cookieHeader.match(/__Secure-better-auth\.session_token=([^;]+)/);
      if (match) {
        newCookie += `; better-auth.session_token=${match[1]}`;
      }
    }
    headers.set("cookie", newCookie);
  }

  return headers;
}
