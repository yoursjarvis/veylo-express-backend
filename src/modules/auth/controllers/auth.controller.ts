import type { Request, Response } from "express";

import { resolvePostLoginRedirectForUser } from "@/core/auth/redirect";
import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
  verifyEmailQuerySchema,
} from "@/core/validators/auth.validator";
import { authService } from "@/modules/auth/services/auth.service";
import { config } from "@/utils/config";
import { ok } from "@/utils/http-response";

export const authController = {
  signup: asyncHandler(async (req: Request, res: Response) => {
    const parsed = signUpSchema.parse(req.body);

    await authService.signUp(req, res, {
      firstName: parsed.first_name,
      lastName: parsed.last_name,
      email: parsed.email,
      password: parsed.password,
    });

    return ok(
      res,
      "If the email is valid, you will receive verification instructions shortly.",
    );
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const parsed = loginSchema.parse(req.body);

    const loginResponse = await authService.login(req, res, {
      email: parsed.email,
      password: parsed.password,
    });

    const userObj = loginResponse?.user as
      | { id?: string; email?: string }
      | undefined;
    const sessionObj = loginResponse?.session as
      | { activeOrganizationId?: string | null }
      | undefined;
    const originHint =
      (req.headers.origin as string | undefined) ||
      (req.headers.referer as string | undefined);

    const redirectUrl =
      userObj?.id && userObj?.email
        ? await resolvePostLoginRedirectForUser(
            userObj.id,
            userObj.email,
            sessionObj?.activeOrganizationId,
            parsed.redirect_to,
            originHint,
          )
        : undefined;

    return ok(res, "Login successful", { redirectUrl });
  }),

  redirectTarget: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.auth?.user?.id;
    const email = req.auth?.user?.email;
    const activeOrgId = (
      req.auth?.session as { activeOrganizationId?: string | null } | undefined
    )?.activeOrganizationId;
    const redirectToParam =
      typeof req.query.redirectTo === "string"
        ? req.query.redirectTo
        : undefined;
    const originHint =
      (req.headers.origin as string | undefined) ||
      (req.headers.referer as string | undefined);

    if (!userId || !email) {
      return ok(res, "OK", { redirectUrl: null });
    }

    const redirectUrl = await resolvePostLoginRedirectForUser(
      String(userId),
      String(email),
      activeOrgId,
      redirectToParam,
      originHint,
    );

    return ok(res, "OK", { redirectUrl });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    await authService.logout(req, res);
    return ok(res, "Logout successful");
  }),

  logoutAll: asyncHandler(async (req: Request, res: Response) => {
    await authService.logoutAll(req, res);
    return ok(res, "Logout successful");
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.me(req, res);

    return ok(res, "OK", {
      user: data?.user ?? null,
      session: data?.session ?? null,
    });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    // Best practice: refresh is effectively a no-op unless session updateAge is due.
    const data = await authService.me(req, res);
    return ok(res, "OK", {
      user: data?.user ?? null,
      session: data?.session ?? null,
    });
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const parsed = forgotPasswordSchema.parse(req.body);

    const redirectTo =
      parsed.redirect_to ??
      `${config("app.origins")[0] ?? new URL(config("app.url")).origin}/reset-password`;

    await authService.requestPasswordReset(req, {
      email: parsed.email,
      redirectTo,
    });

    return ok(
      res,
      "If the email is valid, you will receive password reset instructions shortly.",
    );
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const parsed = resetPasswordSchema.parse(req.body);

    await authService.resetPassword(req, res, {
      token: parsed.token,
      newPassword: parsed.new_password,
    });

    return ok(res, "Password reset successful");
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    const parsed = verifyEmailQuerySchema.parse(req.query);
    await authService.verifyEmail(req, res, parsed.token);
    return ok(res, "Email verified");
  }),

  changePassword: asyncHandler(async (req: Request, res: Response) => {
    const parsed = changePasswordSchema.parse(req.body);

    await authService.changePassword(req, res, {
      currentPassword: parsed.current_password,
      newPassword: parsed.new_password,
    });

    return ok(res, "Password changed successfully");
  }),

  sessions: asyncHandler(async (req: Request, res: Response) => {
    const sessions = await authService.listSessions(req);
    return ok(res, "OK", {
      sessions,
      current_session_id: req.auth?.session?.id,
    });
  }),

  revokeSession: asyncHandler(async (req: Request, res: Response) => {
    const sessionId = req.params.id as string;
    await authService.revokeSession(req, sessionId);
    return ok(res, "Session revoked");
  }),

  updateUser: asyncHandler(async (req: Request, res: Response) => {
    // Basic validation could be added here or in a validator
    const data = await authService.updateUser(req, res, req.body);
    return ok(res, "User updated successfully", data);
  }),

  sendTwoFactorOtp: asyncHandler(async (req: Request, res: Response) => {
    await authService.sendTwoFactorOtp(req);
    return ok(res, "OTP sent successfully");
  }),

  enableTwoFactorSocial: asyncHandler(async (req: Request, res: Response) => {
    const otp = req.body.otp as string;
    if (!otp) throw new Error("OTP is required");
    const data = await authService.enableTwoFactorSocial(req, res, { otp });
    return ok(res, "2FA initiated successfully", data);
  }),
};
