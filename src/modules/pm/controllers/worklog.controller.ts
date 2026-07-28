import type { Request, Response } from "express";

import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import {
  verifyProjectAccess,
  resolveSession,
} from "@/core/middleware/project-access.middleware";
import {
  workLogCreateSchema,
  workLogUpdateSchema,
} from "@/core/validators/worklog.validator";
import prisma from "@/lib/prisma";
import { workLogService } from "@/modules/pm/services/worklog.service";
import { NotFoundException } from "@/utils/app-error";
import { ok } from "@/utils/http-response";

export const workLogController = {
  createWorkLog: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;
    const task = await prisma.pMTask.findUnique({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      task.projectId,
      "timesheet:create",
    );
    const validatedData = workLogCreateSchema.parse(req.body);

    const workLog = await workLogService.createWorkLog(
      taskId,
      userId,
      validatedData,
    );
    return ok(res, "Work log created successfully", workLog);
  }),

  getTaskWorkLogs: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;
    const task = await prisma.pMTask.findUnique({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    await verifyProjectAccess(req, task.projectId, "timesheet:read");
    const logs = await workLogService.getTaskWorkLogs(taskId);
    return ok(res, "PMTask work logs fetched successfully", logs);
  }),

  getProjectWorkLogs: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    await verifyProjectAccess(req, projectId, "timesheet:read");

    const logs = await workLogService.getProjectWorkLogs(projectId);
    return ok(res, "PMProject work logs fetched successfully", logs);
  }),

  updateWorkLog: asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { userId } = await resolveSession(req);
    const validatedData = workLogUpdateSchema.parse(req.body);

    const workLog = await workLogService.updateWorkLog(
      id,
      userId,
      validatedData,
    );
    return ok(res, "Work log updated successfully", workLog);
  }),

  deleteWorkLog: asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { userId } = await resolveSession(req);

    await workLogService.deleteWorkLog(id, userId);
    return ok(res, "Work log deleted successfully");
  }),
};
