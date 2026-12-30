import type { Request, Response } from "express";
import { z } from "zod";

import { mediaService } from "@/core/media";
import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import {
  verifyProjectAccess,
  resolveSession,
} from "@/core/middleware/project-access.middleware";
import {
  taskCreateSchema,
  taskUpdateSchema,
} from "@/core/validators/task.validator";
import { taskRepository } from "@/modules/pm/repositories/task.repository";
import { taskService } from "@/modules/pm/services/task.service";
import { BadRequestException, NotFoundException } from "@/utils/app-error";
import { ok } from "@/utils/http-response";

export const taskController = {
  createTask: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    const { userId, project } = await verifyProjectAccess(
      req,
      projectId,
      "task:create",
    );
    const { organizationId } = project;

    const validatedData = taskCreateSchema.parse(req.body);

    const task = await taskService.createTask(
      projectId,
      userId,
      organizationId,
      validatedData,
    );

    return ok(res, "PMTask created successfully", task);
  }),

  getTasks: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    const { userId } = await verifyProjectAccess(req, projectId, "task:read");

    const tasks = await taskService.getTasks(projectId, req.query, userId);

    return ok(res, "Tasks fetched successfully", tasks);
  }),

  getTask: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.id as string;
    const { userId } = await resolveSession(req);
    const task = await taskService.getTask(taskId, userId);

    // Verify project access
    await verifyProjectAccess(req, task.projectId, "task:read");

    return ok(res, "PMTask details fetched successfully", task);
  }),

  updateTask: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.id as string;
    const { userId } = await resolveSession(req);
    const task = await taskService.getTask(taskId, userId);

    await verifyProjectAccess(req, task.projectId, "task:update");
    const validatedData = taskUpdateSchema.parse(req.body);

    const updatedTask = await taskService.updateTask(
      taskId,
      userId,
      validatedData,
    );

    return ok(res, "PMTask updated successfully", updatedTask);
  }),

  deleteTask: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.id as string;
    const { userId } = await resolveSession(req);
    const task = await taskService.getTask(taskId, userId);

    await verifyProjectAccess(req, task.projectId, "task:delete");

    await taskService.deleteTask(taskId, userId);

    return ok(res, "PMTask deleted successfully");
  }),

  uploadAttachment: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;
    const { userId } = await resolveSession(req);

    if (!req.file) {
      throw new BadRequestException("No file uploaded");
    }

    const task = await taskService.getTask(taskId, userId);
    await verifyProjectAccess(req, task.projectId, "task:update");

    const media = await mediaService.addMedia(
      "Task",
      taskId,
      {
        buffer: req.file.buffer,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
      "task_attachments",
      false,
    );

    const url = mediaService.generateUrl(media);

    return ok(res, "Attachment uploaded successfully", {
      id: media.id,
      name: media.name,
      fileName: media.fileName,
      mimeType: media.mimeType,
      size: media.size,
      url,
      createdAt: media.createdAt,
    });
  }),

  deleteAttachment: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;
    const attachmentId = req.params.attachmentId as string;
    const { userId } = await resolveSession(req);

    const task = await taskService.getTask(taskId, userId);
    await verifyProjectAccess(req, task.projectId, "task:update");

    const deleted = await mediaService.deleteMedia(attachmentId, {
      modelType: "Task",
      modelId: taskId,
    });
    if (!deleted) {
      throw new NotFoundException("Attachment not found");
    }

    return ok(res, "Attachment deleted successfully");
  }),

  bulkDeleteAttachments: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;
    const { userId } = await resolveSession(req);

    const schema = z.object({
      attachmentIds: z.array(z.string().uuid()).min(1),
    });
    const { attachmentIds } = schema.parse(req.body);

    const task = await taskService.getTask(taskId, userId);
    await verifyProjectAccess(req, task.projectId, "task:update");

    const result = await mediaService.deleteMediaMany(attachmentIds, {
      modelType: "Task",
      modelId: taskId,
    });

    if (result.deletedCount === 0) {
      throw new NotFoundException("No matching attachments found to delete");
    }

    return ok(res, "Attachments deleted successfully", result);
  }),

  restoreTask: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.id as string;
    const { userId } = await resolveSession(req);
    const task = await taskRepository.findTaskByIdWithTrashed(taskId);

    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    await verifyProjectAccess(req, task.projectId, "task:restore");

    await taskService.restoreTask(taskId, userId);

    return ok(res, "PMTask restored successfully");
  }),

  forceDeleteTask: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.id as string;
    const { userId } = await resolveSession(req);
    const task = await taskRepository.findTaskByIdWithTrashed(taskId);

    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    await verifyProjectAccess(req, task.projectId, "task:force-delete");

    await taskService.forceDeleteTask(taskId, userId);

    return ok(res, "PMTask permanently deleted");
  }),
};
