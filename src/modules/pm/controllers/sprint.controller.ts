import type { Request, Response } from "express";

import { asyncHandler } from "@/core/middleware/async-handler.middleware";
import { verifyProjectAccess } from "@/core/middleware/project-access.middleware";
import {
  sprintCreateSchema,
  sprintUpdateSchema,
} from "@/core/validators/sprint.validator";
import { sprintRepository } from "@/modules/pm/repositories/sprint.repository";
import { sprintService } from "@/modules/pm/services/sprint.service";
import { NotFoundException } from "@/utils/app-error";
import { ok } from "@/utils/http-response";

export const sprintController = {
  createSprint: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    const { project } = await verifyProjectAccess(
      req,
      projectId,
      "sprint:create",
    );
    const { organizationId } = project;

    const validatedData = sprintCreateSchema.parse(req.body);

    const sprint = await sprintService.createSprint(
      projectId,
      organizationId,
      validatedData,
    );

    return ok(res, "PMSprint created successfully", sprint);
  }),

  getSprints: asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;
    await verifyProjectAccess(req, projectId, "sprint:read");

    const sprints = await sprintService.getSprints(projectId);

    return ok(res, "Sprints fetched successfully", sprints);
  }),

  getSprint: asyncHandler(async (req: Request, res: Response) => {
    const sprintId = req.params.id as string;

    const sprint = await sprintRepository.findByIdWithTasks(sprintId);
    if (!sprint) {
      throw new NotFoundException("PMSprint not found");
    }

    await verifyProjectAccess(req, sprint.projectId, "sprint:read");

    return ok(res, "PMSprint details fetched successfully", sprint);
  }),

  updateSprint: asyncHandler(async (req: Request, res: Response) => {
    const sprintId = req.params.id as string;

    const existingSprint = await sprintRepository.findById(sprintId);
    if (!existingSprint) {
      throw new NotFoundException("PMSprint not found");
    }

    const { userId } = await verifyProjectAccess(
      req,
      existingSprint.projectId,
      "sprint:update",
    );
    const validatedData = sprintUpdateSchema.parse(req.body);

    const updatedSprint = await sprintService.updateSprint(
      existingSprint,
      validatedData,
      userId,
    );

    return ok(res, "PMSprint updated successfully", updatedSprint);
  }),

  deleteSprint: asyncHandler(async (req: Request, res: Response) => {
    const sprintId = req.params.id as string;

    const sprint = await sprintRepository.findById(sprintId);
    if (!sprint) {
      throw new NotFoundException("PMSprint not found");
    }

    await verifyProjectAccess(req, sprint.projectId, "sprint:delete");

    await sprintService.deleteSprint(sprintId);

    return ok(res, "PMSprint deleted successfully");
  }),

  restoreSprint: asyncHandler(async (req: Request, res: Response) => {
    const sprintId = req.params.id as string;

    const sprint = await sprintRepository.findByIdWithTrashed(sprintId);
    if (!sprint) {
      throw new NotFoundException("PMSprint not found");
    }

    await verifyProjectAccess(req, sprint.projectId, "sprint:restore");

    await sprintService.restoreSprint(sprintId);

    return ok(res, "PMSprint restored successfully");
  }),

  forceDeleteSprint: asyncHandler(async (req: Request, res: Response) => {
    const sprintId = req.params.id as string;

    const sprint = await sprintRepository.findByIdWithTrashed(sprintId);
    if (!sprint) {
      throw new NotFoundException("PMSprint not found");
    }

    await verifyProjectAccess(req, sprint.projectId, "sprint:force-delete");

    await sprintService.forceDeleteSprint(sprintId);

    return ok(res, "PMSprint permanently deleted");
  }),
};
