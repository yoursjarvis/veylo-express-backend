import type { Request, Response } from "express";

import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import prisma from "@/lib/prisma";
import { verifyProjectAccess } from "@/core/middleware/project-access.middleware";
import {
  commentReactionSchema,
  commentSchema,
  customFieldSchema,
  statusSchema,
  statusUpdateSchema,
  subtaskSchema,
} from "@/core/validators/task-extras.validator";
import { taskExtrasRepository } from "@/modules/pm/repositories/task-extras.repository";
import { taskExtrasService } from "@/modules/pm/services/task-extras.service";
import { NotFoundException } from "@/utils/app-error";
import { ok } from "@/utils/http-response";

export const taskExtrasController = {
  // --- TASK STATUS CODES ---
  createStatus: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    const { project } = await verifyProjectAccess(
      req,
      projectId,
      "project-status:create",
    );
    const { organizationId } = project;

    const validatedData = statusSchema.parse(req.body);

    const status = await taskExtrasService.createStatus(
      projectId,
      organizationId,
      validatedData,
    );

    return ok(res, "Status created successfully", status);
  }),

  getStatuses: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    await verifyProjectAccess(req, projectId, "project-status:read");

    const statuses = await taskExtrasService.getStatuses(projectId);

    return ok(res, "Statuses fetched successfully", statuses);
  }),

  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const statusId = req.params.id as string;

    const existingStatus = await taskExtrasRepository.findStatusById(statusId);
    if (!existingStatus) {
      throw new NotFoundException("Status not found");
    }

    await verifyProjectAccess(
      req,
      existingStatus.projectId,
      "project-status:update",
    );

    const validatedData = statusUpdateSchema.parse(req.body);

    const updated = await taskExtrasService.updateStatus(
      statusId,
      validatedData,
    );

    return ok(res, "Status updated successfully", updated);
  }),

  deleteStatus: asyncHandler(async (req: Request, res: Response) => {
    const statusId = req.params.id as string;

    const existingStatus = await taskExtrasRepository.findStatusById(statusId);
    if (!existingStatus) {
      throw new NotFoundException("Status not found");
    }

    await verifyProjectAccess(
      req,
      existingStatus.projectId,
      "project-status:delete",
    );

    await taskExtrasService.deleteStatus(statusId);

    return ok(res, "Status deleted successfully");
  }),

  restoreStatus: asyncHandler(async (req: Request, res: Response) => {
    const statusId = req.params.id as string;

    const status =
      await taskExtrasRepository.findStatusByIdWithTrashed(statusId);
    if (!status) {
      throw new NotFoundException("Status not found");
    }

    await verifyProjectAccess(req, status.projectId, "project-status:restore");

    await taskExtrasService.restoreStatus(statusId);

    return ok(res, "Status restored successfully");
  }),

  forceDeleteStatus: asyncHandler(async (req: Request, res: Response) => {
    const statusId = req.params.id as string;

    const status =
      await taskExtrasRepository.findStatusByIdWithTrashed(statusId);
    if (!status) {
      throw new NotFoundException("Status not found");
    }

    await verifyProjectAccess(
      req,
      status.projectId,
      "project-status:force-delete",
    );

    await taskExtrasService.forceDeleteStatus(statusId);

    return ok(res, "Status permanently deleted");
  }),

  // --- SUBTASK CHECKLIST ---
  createSubtask: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;

    const task = await taskExtrasRepository.findTaskById(taskId);
    if (!task) {
      throw new NotFoundException("Parent task not found");
    }

    const { userId, project } = await verifyProjectAccess(
      req,
      task.projectId,
      "task:create",
    );
    const { organizationId } = project;
    const validatedData = subtaskSchema.parse(req.body);

    const subtask = await taskExtrasService.createSubtask(
      taskId,
      organizationId,
      validatedData,
      userId,
    );

    return ok(res, "Subtask added successfully", subtask);
  }),

  updateSubtask: asyncHandler(async (req: Request, res: Response) => {
    const subtaskId = req.params.id as string;

    const subtask = await taskExtrasRepository.findSubtaskById(subtaskId);
    if (!subtask) {
      throw new NotFoundException("Subtask not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      subtask.parentTask!.projectId,
      "task:update",
    );
    const validatedData = subtaskSchema.partial().parse(req.body);

    const updated = await taskExtrasService.updateSubtask(
      {
        ...subtask,
        taskId: subtask.parentTaskId!,
        isCompleted: subtask.status?.category === "done",
      },
      validatedData,
      userId,
    );

    return ok(res, "Subtask updated successfully", updated);
  }),

  deleteSubtask: asyncHandler(async (req: Request, res: Response) => {
    const subtaskId = req.params.id as string;

    const subtask = await taskExtrasRepository.findSubtaskById(subtaskId);
    if (!subtask) {
      throw new NotFoundException("Subtask not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      subtask.parentTask!.projectId,
      "task:delete",
    );

    await taskExtrasService.deleteSubtask(
      { ...subtask, taskId: subtask.parentTaskId! },
      userId,
    );

    return ok(res, "Subtask deleted successfully");
  }),

  // --- COMMENTS ---
  createComment: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;

    const task = await taskExtrasRepository.findTaskById(taskId);
    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    const { userId, project } = await verifyProjectAccess(
      req,
      task.projectId,
      "task:comment",
    );
    const { organizationId } = project;
    const validatedData = commentSchema.parse(req.body);

    const comment = await taskExtrasService.createComment(
      taskId,
      organizationId,
      validatedData,
      userId,
    );

    return ok(res, "Comment added successfully", comment);
  }),

  deleteComment: asyncHandler(async (req: Request, res: Response) => {
    const commentId = req.params.id as string;

    const comment = await taskExtrasRepository.findCommentById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    const { userId, activeOrgId } = await verifyProjectAccess(
      req,
      comment.task.projectId,
      "task:delete-own-comment",
    );

    await taskExtrasService.deleteComment(comment, userId, activeOrgId);

    return ok(res, "Comment deleted successfully");
  }),

  restoreComment: asyncHandler(async (req: Request, res: Response) => {
    const commentId = req.params.id as string;

    const comment =
      await taskExtrasRepository.findCommentByIdWithTrashed(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    await verifyProjectAccess(
      req,
      comment.task.projectId,
      "task:delete-own-comment",
    );

    await taskExtrasService.restoreComment(commentId);

    return ok(res, "Comment restored successfully");
  }),

  forceDeleteComment: asyncHandler(async (req: Request, res: Response) => {
    const commentId = req.params.id as string;

    const comment =
      await taskExtrasRepository.findCommentByIdWithTrashed(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    await verifyProjectAccess(
      req,
      comment.task.projectId,
      "task:delete-own-comment",
    );

    await taskExtrasService.forceDeleteComment(commentId);

    return ok(res, "Comment permanently deleted");
  }),

  updateComment: asyncHandler(async (req: Request, res: Response) => {
    const commentId = req.params.id as string;

    const comment = await taskExtrasRepository.findCommentById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      comment.task.projectId,
      "task:comment",
    );
    const validatedData = commentSchema.parse(req.body);

    const updatedComment = await taskExtrasService.updateComment(
      commentId,
      validatedData,
      userId,
    );

    return ok(res, "Comment updated successfully", updatedComment);
  }),

  // --- CUSTOM FIELDS ---
  createCustomField: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    const { project } = await verifyProjectAccess(
      req,
      projectId,
      "project-custom-field:create",
    );
    const { organizationId } = project;

    const validatedData = customFieldSchema.parse(req.body);

    const field = await taskExtrasService.createCustomField(
      projectId,
      organizationId,
      validatedData,
    );

    return ok(res, "Custom field defined successfully", field);
  }),

  getCustomFields: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    await verifyProjectAccess(req, projectId, "project-custom-field:read");

    const fields = await taskExtrasService.getCustomFields(projectId);

    return ok(res, "Custom fields fetched successfully", fields);
  }),

  deleteCustomField: asyncHandler(async (req: Request, res: Response) => {
    const fieldId = req.params.id as string;

    const field = await taskExtrasRepository.findCustomFieldById(fieldId);
    if (!field) {
      throw new NotFoundException("Custom field not found");
    }

    await verifyProjectAccess(
      req,
      field.projectId,
      "project-custom-field:delete",
    );

    await taskExtrasService.deleteCustomField(fieldId);

    return ok(res, "Custom field deleted successfully");
  }),

  restoreCustomField: asyncHandler(async (req: Request, res: Response) => {
    const fieldId = req.params.id as string;

    const field =
      await taskExtrasRepository.findCustomFieldByIdWithTrashed(fieldId);
    if (!field) {
      throw new NotFoundException("Custom field not found");
    }

    await verifyProjectAccess(
      req,
      field.projectId,
      "project-custom-field:restore",
    );

    await taskExtrasService.restoreCustomField(fieldId);

    return ok(res, "Custom field restored successfully");
  }),

  forceDeleteCustomField: asyncHandler(async (req: Request, res: Response) => {
    const fieldId = req.params.id as string;

    const field =
      await taskExtrasRepository.findCustomFieldByIdWithTrashed(fieldId);
    if (!field) {
      throw new NotFoundException("Custom field not found");
    }

    await verifyProjectAccess(
      req,
      field.projectId,
      "project-custom-field:force-delete",
    );

    await taskExtrasService.forceDeleteCustomField(fieldId);

    return ok(res, "Custom field permanently deleted");
  }),

  getReactionUsers: asyncHandler(async (req: Request, res: Response) => {
    const commentId = req.params.commentId as string;
    const emoji = decodeURIComponent(req.params.emoji as string);

    const comment = await taskExtrasRepository.findCommentById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    await verifyProjectAccess(req, comment.task.projectId, "task:read");

    const reactions = await taskExtrasService.getReactionUsers(commentId, emoji);
    const userIds = Array.from(new Set(reactions.map((r) => r.userId).filter(Boolean)));
    const users =
      userIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true, image: true },
          })
        : [];

    return ok(res, "Users fetched successfully", users);
  }),

  toggleCommentReaction: asyncHandler(async (req: Request, res: Response) => {
    const commentId = req.params.commentId as string;
    const { emoji: rawEmoji } = commentReactionSchema.parse(req.body);
    const emoji = rawEmoji.trim();

    const comment = await taskExtrasRepository.findCommentById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      comment.task.projectId,
      "task:comment",
    );

    const result = await taskExtrasService.toggleCommentReaction(
      commentId,
      userId,
      emoji,
    );

    return ok(
      res,
      result.toggledOn
        ? "Reaction added successfully"
        : "Reaction removed successfully",
      result,
    );
  }),
};
