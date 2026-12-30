import { betterAuth, type SecondaryStorage } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import {
  admin,
  bearer,
  lastLoginMethod,
  organization,
  twoFactor,
} from "better-auth/plugins";
import {
  adminAc,
  memberAc,
  ownerAc,
} from "better-auth/plugins/organization/access";

import { mailService } from "@/core/mail";
import { logger } from "@/lib/logger";
import prisma, { basePrisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";
import { config } from "@/utils/config";

function resolveTrustedOrigins(): string[] {
  const origins = config("app.origins") || [];
  const trusted = new Set<string>(origins);

  for (const origin of origins) {
    try {
      const url = new URL(origin);
      // Add wildcard for subdomains (e.g., http://*.veylo.local:3000)
      trusted.add(
        `${url.protocol}//*.${url.hostname}${url.port ? `:${url.port}` : ""}`,
      );
      trusted.add(`*.${url.hostname}`);
      trusted.add(url.hostname);
    } catch {
      // ignore invalid origins
    }
  }

  trusted.add("*.veylo.com");
  trusted.add("*.veylo.local");
  trusted.add("*.veylo.test");
  trusted.add("*.localhost");
  trusted.add("localhost");
  trusted.add("127.0.0.1");

  try {
    const appUrl = config("app.url");
    if (appUrl) trusted.add(new URL(appUrl).origin);
  } catch {}

  return Array.from(trusted);
}

function buildSecondaryStorage(): SecondaryStorage | undefined {
  if (!config("auth.betterAuth.secondaryStorageEnabled")) return undefined;

  return {
    async get(key) {
      return await redis.get(key);
    },
    async set(key, value, ttl) {
      if (ttl && ttl > 0) {
        await redis.set(key, value, "EX", ttl);
        return;
      }
      await redis.set(key, value);
    },
    async delete(key) {
      await redis.del(key);
    },
  };
}

export const auth = betterAuth({
  debug: true,
  appName: config("app.name"),
  baseURL: config("auth.betterAuth.url"),
  basePath: "/api/v1/auth",
  secret: config("auth.betterAuth.secret"),

  trustedOrigins: resolveTrustedOrigins(),
  database: prismaAdapter(basePrisma, {
    provider: "postgresql",
  }),
  secondaryStorage: buildSecondaryStorage(),
  advanced: {
    useSecureCookies:
      config("app.env") === "production" ||
      String(config("auth.betterAuth.url") || "").startsWith("https://"),
    crossSubDomainCookies: {
      enabled: Boolean(config("app.domain")),
      domain: config("app.domain"),
    },
    database: {
      generateId: "uuid",
    },
  },
  user: {
    additionalFields: {
      firstName: { type: "string", required: true },
      lastName: { type: "string", required: true },
      notificationPreferences: {
        type: "string",
        required: false,
        defaultValue: "[]",
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      lastLoginAt: { type: "date", required: false, input: false },
      passwordChangedAt: { type: "date", required: false, input: false },
      failedLoginAttempts: {
        type: "number",
        required: false,
        defaultValue: 0,
        input: false,
      },
      lockedUntil: { type: "date", required: false, input: false },
      deletedAt: { type: "date", required: false, input: false },
      timezone: { type: "string", required: false },
      dateTimeFormat: { type: "string", required: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Check if the user is being invited
          const invitation = await prisma.organizationInvitation.findFirst({
            where: {
              email: user.email,
              status: "PENDING",
            },
          });

          if (invitation) {
            return {
              data: {
                ...user,
                emailVerified: true,
              },
            };
          }

          return { data: user };
        },
        after: async (user) => {
          if (user.emailVerified) {
            try {
              const firstName =
                typeof (user as { firstName?: unknown }).firstName === "string"
                  ? (user as { firstName?: string }).firstName
                  : undefined;

              void mailService
                .to(user.email, user.name ?? undefined)
                .view("welcome", { firstName })
                .queue();
            } catch (error) {
              logger.error(
                { error, userId: user.id },
                "[AUTH][welcome] enqueue failed for verified signup",
              );
            }
          }

          // Auto-accept pending invitations
          try {
            const invitations = await prisma.organizationInvitation.findMany({
              where: { email: user.email, status: "PENDING" },
            });

            for (const inv of invitations) {
              // Create the member record in userOrganization
              await prisma.userOrganization.create({
                data: {
                  organizationId: inv.orgId,
                  userId: user.id,
                  role: inv.role || "ORG_MEMBER",
                },
              });

              // Assign org role via UserRoleAssignment
              const roleName = (inv.role || "member").toLowerCase();
              const orgRole = await prisma.role.findFirst({
                where: { organizationId: inv.orgId, name: roleName },
              });
              if (orgRole) {
                await prisma.userRoleAssignment.create({
                  data: {
                    userId: user.id,
                    roleId: orgRole.id,
                    scopeType: "ORGANIZATION",
                    scopeId: inv.orgId,
                    organizationId: inv.orgId,
                  },
                });
              }

              // If projectIds scope is defined, add user to those projects
              const projectIdsList = inv.projectIds as string[] | null;
              if (projectIdsList && Array.isArray(projectIdsList)) {
                for (const projectId of projectIdsList) {
                  if (typeof projectId === "string") {
                    try {
                      await prisma.projectMember.create({
                        data: {
                          projectId,
                          userId: user.id,
                          organizationId: inv.orgId,
                        },
                      });

                      const projectRole = await prisma.role.findFirst({
                        where: {
                          organizationId: inv.orgId,
                          name: "member",
                        },
                      });
                      if (projectRole) {
                        await prisma.userRoleAssignment.create({
                          data: {
                            userId: user.id,
                            roleId: projectRole.id,
                            scopeType: "PROJECT",
                            scopeId: projectId,
                            organizationId: inv.orgId,
                          },
                        });
                      }
                    } catch (err) {
                      logger.error(
                        { err, projectId, userId: user.id },
                        "[AUTH][invite] Failed to auto-assign project",
                      );
                    }
                  }
                }
              }

              // Mark invitation as accepted
              await prisma.organizationInvitation.update({
                where: { id: inv.id },
                data: { status: "ACCEPTED" },
              });
            }
          } catch (error) {
            logger.error(
              { error, userId: user.id },
              "[AUTH][invite] auto-accept failed",
            );
          }
        },
      },
    },
  },
  session: {
    storeSessionInDatabase: true,
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
    additionalFields: {
      activeOrganizationId: { type: "string", required: false },
      deviceName: { type: "string", required: false, input: false },
      browser: { type: "string", required: false, input: false },
      os: { type: "string", required: false, input: false },
      country: { type: "string", required: false, input: false },
      location: { type: "string", required: false, input: false },
      lastActiveAt: { type: "date", required: false, input: false },
      revokedAt: { type: "date", required: false, input: false },
    },
  },
  socialProviders: {
    google: {
      clientId: config("auth.social.google.clientId"),
      clientSecret: config("auth.social.google.clientSecret"),
      mapProfileToUser: (profile: {
        name?: string | null;
        email?: string | null;
        picture?: string | null;
        given_name?: string | null;
        family_name?: string | null;
      }) => {
        return {
          name: profile.name || undefined,
          email: profile.email || undefined,
          image: profile.picture || undefined,
          firstName:
            profile.given_name || profile.name?.split(" ")[0] || "User",
          lastName:
            profile.family_name ||
            profile.name?.split(" ").slice(1).join(" ") ||
            "Name",
        };
      },
    },
    github: {
      clientId: config("auth.social.github.clientId"),
      clientSecret: config("auth.social.github.clientSecret"),
      mapProfileToUser: (profile: {
        name?: string | null;
        login?: string | null;
        email?: string | null;
        avatar_url?: string | null;
      }) => {
        const parts = (profile.name || profile.login || "").split(" ");
        return {
          name: profile.name || profile.login || undefined,
          email: profile.email || undefined,
          image: profile.avatar_url || undefined,
          firstName: parts[0] || "User",
          lastName: parts.slice(1).join(" ") || "Name",
        };
      },
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, token }, _request) => {
      const origin =
        _request?.headers.get("origin") ||
        (_request?.headers.get("referer")
          ? new URL(_request.headers.get("referer")!).origin
          : null) ||
        config("auth.betterAuth.emailVerificationRedirectURL").replace(
          /\/verify-email$/,
          "",
        );

      const verifyUrl = `${origin}/verify-email?token=${encodeURIComponent(token)}`;

      try {
        const firstName =
          typeof (user as { firstName?: unknown }).firstName === "string"
            ? (user as { firstName?: string }).firstName
            : undefined;

        void mailService
          .to(user.email, user.name ?? undefined)
          .view("verify-email", { firstName, verifyUrl })
          .queue();
      } catch (error) {
        logger.error({ error }, "[AUTH][verify-email] enqueue failed");
      }
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    autoSignIn: false,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, url }, _request) => {
      const token = (() => {
        try {
          return new URL(url).searchParams.get("token") ?? undefined;
        } catch {
          return undefined;
        }
      })();

      const origin =
        _request?.headers.get("origin") ||
        (_request?.headers.get("referer")
          ? new URL(_request.headers.get("referer")!).origin
          : null) ||
        config("auth.betterAuth.resetPasswordRedirectURL").replace(
          /\/reset-password$/,
          "",
        );

      const resetUrl = token
        ? `${origin}/reset-password?token=${encodeURIComponent(token)}`
        : `${origin}/reset-password`;

      try {
        const firstName =
          typeof (user as { firstName?: unknown }).firstName === "string"
            ? (user as { firstName?: string }).firstName
            : undefined;

        void mailService
          .to(user.email, user.name ?? undefined)
          .view("forgot-password", { firstName, resetUrl })
          .queue();
      } catch (error) {
        logger.error({ error }, "[AUTH][forgot-password] enqueue failed");
      }
    },
    onPasswordReset: async ({ user }, _request) => {
      try {
        const firstName =
          typeof (user as { firstName?: unknown }).firstName === "string"
            ? (user as { firstName?: string }).firstName
            : undefined;

        void mailService
          .to(user.email, user.name ?? undefined)
          .view("reset-password-success", { firstName })
          .queue();
      } catch (error) {
        logger.error(
          { error },
          "[AUTH][reset-password-success] enqueue failed",
        );
      }
    },
  },
  plugins: [
    bearer(),
    lastLoginMethod(),
    admin(),
    organization({
      creatorRole: "owner",
      roles: {
        owner: ownerAc,
        admin: adminAc,
        member: memberAc,
        // Map legacy UserOrganization role values created by orgRepository so
        // organization owners retain full Better Auth permissions by default.
        ORG_OWNER: ownerAc,
        ORG_ADMIN: ownerAc,
        ORG_MEMBER: memberAc,
      },
      schema: {
        member: {
          modelName: "userOrganization",
        },
        invitation: {
          modelName: "organizationInvitation",
          fields: {
            organizationId: "orgId",
          },
        },
      },
      sendInvitationEmail: async (data) => {
        const organization = await prisma.organization.findUnique({
          where: { id: data.organization.id },
          select: { slug: true, name: true },
        });

        const frontendUrl = new URL(config("app.frontendUrl"));
        if (organization?.slug) {
          frontendUrl.hostname = `${organization.slug}.${frontendUrl.hostname}`;
        }

        const inviteUrl = `${frontendUrl.origin}/accept-invite?id=${data.id}`;
        try {
          void mailService
            .to(data.email)
            .view("invite", {
              inviteUrl,
              organizationName: organization?.name || data.organization.name,
              role: data.role,
            })
            .queue();
        } catch (error) {
          logger.error(
            { error, email: data.email },
            "[AUTH][invite] enqueue failed",
          );
        }
      },
    }),
    twoFactor({
      issuer: config("app.name"),
      allowPasswordless: true,
    }),
  ],
});
