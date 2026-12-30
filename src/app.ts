import path from "path";

import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";

import { errorMiddleware } from "@/core/middleware/error-handler.middlware";
import { metricsMiddleware } from "@/core/middleware/metrics.middleware";
import { rateLimit } from "@/core/middleware/rate-limit.middleware";
import { requestContextStoreMiddleware } from "@/core/middleware/request-context-store.middleware";
import { requestIdMiddleware } from "@/core/middleware/request-id.middleware";
import { auth } from "@/lib/auth/auth";
import { logger } from "@/lib/logger";
import { healthController } from "@/modules/core/controllers/health.controller";
import { register } from "@/monitoring/metrics";
import { routes } from "@/routes";
import { config } from "@/utils/config";

import { bullBoardAdapter } from "./lib/bull-board";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: false, // Allow loading images from different origins if needed
    xFrameOptions: false, // Allow frontend to frame PDFs for preview
    contentSecurityPolicy: false, // Allow browser to render PDFs
  }),
);

app.use(requestIdMiddleware);

app.use(
  pinoHttp({
    logger,
    genReqId: (req) => req.headers["x-request-id"] as string,
  }),
);

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = config("app.origins");
      if (allowed.includes("*")) return callback(null, true);
      if (!origin) return callback(null, true); // non-browser clients / server-side

      if (allowed.includes(origin)) return callback(null, true);

      try {
        const originUrl = new URL(origin);
        const originHost = originUrl.hostname;

        // Allow any multi-level subdomains of veylo.com, veylo.local, veylo.test, or localhost
        if (
          originHost === "veylo.com" ||
          originHost.endsWith(".veylo.com") ||
          originHost === "veylo.local" ||
          originHost.endsWith(".veylo.local") ||
          originHost === "veylo.test" ||
          originHost.endsWith(".veylo.test") ||
          originHost === "localhost" ||
          originHost.endsWith(".localhost") ||
          originHost === "127.0.0.1"
        ) {
          return callback(null, true);
        }

        for (const allowedStr of allowed) {
          if (allowedStr === "*") continue;
          const cleanStr = allowedStr
            .replace("://*", "://")
            .replace("://.*", "://");
          try {
            const allowedUrl = new URL(cleanStr);
            if (
              originUrl.protocol === allowedUrl.protocol &&
              originUrl.port === allowedUrl.port &&
              (originHost === allowedUrl.hostname ||
                originHost.endsWith(`.${allowedUrl.hostname}`))
            ) {
              return callback(null, true);
            }
          } catch {
            // Ignore invalid allowed URL format
          }
        }
      } catch (_e) {
        // Ignore invalid request origin
      }

      return callback(null, false);
    },
    credentials: config("cors.credentials"),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Request-Id",
      "X-Tenant-Slug",
      "x-tenant-slug",
      "x-permissions-version",
      "x-requested-with",
    ],
    exposedHeaders: ["x-permissions-version", "x-tenant-slug"],
  }),
);

app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(requestContextStoreMiddleware);

// Serve static files from storage directory
const storageRoot = config("storage.disks.local.root") || "storage/app";
app.use("/storage", express.static(path.join(process.cwd(), storageRoot)));

app.use(metricsMiddleware);

app.use(
  rateLimit({
    keyPrefix: "global",
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 100 requests per window
    key: (req) => req.ip || "unknown",
  }),
);

// BullMQ Admin Dashboard
app.use("/admin/queues", bullBoardAdapter.getRouter());

// Normalize session token and headers for all downstream handlers (routes & better-auth)
app.use((req, _res, next) => {
  if (!req.headers.authorization) {
    const customToken = req.headers["x-session-token"] as string | undefined;
    const queryToken =
      typeof req.query?.token === "string" ? req.query.token : undefined;
    let cookieToken: string | undefined;
    if (req.headers.cookie) {
      const match = req.headers.cookie.match(
        /(?:__Secure-)?better-auth\.session_token=([^;]+)/,
      );
      if (match && match[1]) {
        let val = match[1].trim();
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.slice(1, -1);
        }
        if (val.startsWith("s%3A") || val.startsWith("s:")) {
          val = val.replace(/^s%3A|^s:/, "");
        }
        try {
          val = decodeURIComponent(val);
        } catch {
          // Keep the original value if it is not valid URI encoding
        }
        cookieToken = val.split(".")[0];
      }
    }
    const token = customToken || queryToken || cookieToken;
    if (token && typeof token === "string" && token.trim()) {
      req.headers.authorization = `Bearer ${token.trim()}`;
    }
  }

  const cookieHeader = req.headers.cookie;
  if (cookieHeader && typeof cookieHeader === "string") {
    const hasSecure = cookieHeader.includes(
      "__Secure-better-auth.session_token=",
    );
    const hasNormal = cookieHeader.includes("better-auth.session_token=");
    if (hasNormal && !hasSecure) {
      const match = cookieHeader.match(/better-auth\.session_token=([^;]+)/);
      if (match) {
        req.headers.cookie += `; __Secure-better-auth.session_token=${match[1]}`;
      }
    } else if (hasSecure && !hasNormal) {
      const match = cookieHeader.match(
        /__Secure-better-auth\.session_token=([^;]+)/,
      );
      if (match) {
        req.headers.cookie += `; better-auth.session_token=${match[1]}`;
      }
    }
  }
  next();
});

// Main API Routes
app.use(routes);

// Better Auth handler (catches what routes doesn't, like social callbacks)
app.use("/api/v1/auth", toNodeHandler(auth));

app.get("/healthz", healthController.healthz);
app.get("/readyz", healthController.readyz);
app.get("/livez", healthController.livez);
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    env: config("app.env"),
  });
});

app.use(errorMiddleware);

export default app;
