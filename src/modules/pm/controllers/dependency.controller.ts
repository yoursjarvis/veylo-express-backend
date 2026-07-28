import type { Request, Response } from "express";

import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import { verifyProjectAccess } from "@/core/middleware/project-access.middleware";
import { dependencyCreateSchema } from "@/core/validators/dependency.validator";
import { dependencyRepository } from "@/modules/pm/repositories/dependency.repository";
import { dependencyService } from "@/modules/pm/services/dependency.service";
import { BadRequestException, NotFoundException } from "@/utils/app-error";
import { ok } from "@/utils/http-response";

export const dependencyController = {
  getDependencies: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;

    const result = await dependencyService.getDependencies(taskId);

    await verifyProjectAccess(req, result.projectId, "task:read");

    return ok(res, "PMTask dependencies fetched successfully", result.data);
  }),

  createDependency: asyncHandler(async (req: Request, res: Response) => {
    const taskId = req.params.taskId as string;
    const validatedData = dependencyCreateSchema.parse(req.body);

    if (taskId === validatedData.dependencyTaskId) {
      throw new BadRequestException("A task cannot depend on itself");
    }

    const [task, depTask] = await Promise.all([
      dependencyRepository.findTaskById(taskId),
      dependencyRepository.findTaskById(validatedData.dependencyTaskId),
    ]);

    if (!task || !depTask) {
      throw new NotFoundException("One or both tasks not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      task.projectId,
      "task:update",
    );
    await verifyProjectAccess(req, depTask.projectId, "task:update");

    const dependency = await dependencyService.createDependency(
      task,
      depTask,
      validatedData,
      userId,
    );

    return ok(res, "PMTask dependency added successfully", dependency);
  }),

  deleteDependency: asyncHandler(async (req: Request, res: Response) => {
    const dependencyId = req.params.id as string;

    const dependency =
      await dependencyRepository.findDependencyById(dependencyId);

    if (!dependency) {
      throw new NotFoundException("Dependency not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      dependency.blockingTask.projectId,
      "task:update",
    );
    await verifyProjectAccess(
      req,
      dependency.blockedTask.projectId,
      "task:update",
    );

    await dependencyService.deleteDependency(dependency, userId);

    return ok(res, "PMTask dependency deleted successfully");
  }),
};
