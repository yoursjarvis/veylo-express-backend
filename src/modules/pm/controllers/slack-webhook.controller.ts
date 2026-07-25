import type { Request, Response } from "express";

import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import { verifyProjectAccess } from "@/core/middleware/project-access.middleware";
import { webhookSchema } from "@/core/validators/slack-webhook.validator";
import { slackWebhookRepository } from "@/modules/pm/repositories/slack-webhook.repository";
import { slackWebhookService } from "@/modules/pm/services/slack-webhook.service";
import { NotFoundException } from "@/utils/app-error";
import { ok } from "@/utils/http-response";

export const slackWebhookController = {
  getWebhooks: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    await verifyProjectAccess(req, projectId, "project-webhook:read");

    const webhooks = await slackWebhookService.getWebhooks(projectId);

    return ok(res, "Slack webhooks fetched successfully", webhooks);
  }),

  createWebhook: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    await verifyProjectAccess(req, projectId, "project-webhook:create");

    const validatedData = webhookSchema.parse(req.body);

    const webhook = await slackWebhookService.createWebhook(
      projectId,
      validatedData,
    );

    return ok(res, "Slack webhook registered successfully", webhook);
  }),

  deleteWebhook: asyncHandler(async (req: Request, res: Response) => {
    const webhookId = req.params.id as string;

    const webhook = await slackWebhookRepository.findById(webhookId);
    if (!webhook) {
      throw new NotFoundException("Slack webhook not found");
    }

    await verifyProjectAccess(req, webhook.projectId, "project-webhook:delete");

    await slackWebhookService.deleteWebhook(webhookId);

    return ok(res, "Slack webhook deleted successfully");
  }),
};
