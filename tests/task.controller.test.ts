import "dotenv/config";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/core/middleware/async-handler.middleware", () => ({
  asyncHandler: (fn: unknown) => fn,
}));

const { mockVerifyProjectAccess, prismaMock, mockNotificationService } =
  vi.hoisted(() => {
    const taskMock = {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      updateMany: vi.fn(),
      findUniqueWithTrashed: vi.fn(),
      restore: vi.fn(),
      forceDelete: vi.fn(),
    };
    const projectMock = {
      findUnique: vi.fn().mockResolvedValue({
        id: "proj-123",
        organizationId: "org-123",
      }),
      update: vi
        .fn()
        .mockResolvedValue({ projectKey: "PROJ", taskSequence: 1 }),
    };

    const sprintMock = {
      findFirst: vi.fn(),
    };

    return {
      mockVerifyProjectAccess: vi.fn().mockResolvedValue({
        userId: "user-123",
        project: { organizationId: "org-123" },
      }),
      prismaMock: {
        task: taskMock,
        pMTask: taskMock,
        taskStatus: {
          findFirst: vi.fn(),
        },
        sprint: sprintMock,
        pMSprint: sprintMock,
        epic: {
          findFirst: vi.fn(),
        },
        milestone: {
          findFirst: vi.fn(),
        },
        taskActivity: {
          create: vi.fn(),
        },
        subtask: {
          count: vi.fn(),
          updateMany: vi.fn(),
        },
        user: {
          findUnique: vi.fn(),
        },
        project: projectMock,
        pMProject: projectMock,
        userOrganization: {
          findFirst: vi.fn().mockResolvedValue(null),
        },
        media: {
          findMany: vi.fn().mockResolvedValue([]),
        },
        workflowTransition: {
          findMany: vi.fn().mockResolvedValue([]),
        },
      },
      mockNotificationService: {
        handleTaskCreated: vi.fn(),
        handleTaskUpdated: vi.fn(),
        handleCommentAdded: vi.fn(),
        handleCommentReaction: vi.fn(),
        handleAddedToProject: vi.fn(),
      },
    };
  });

vi.mock("../src/core/middleware/project-access.middleware", () => ({
  verifyProjectAccess: mockVerifyProjectAccess,
  resolveSession: vi
    .fn()
    .mockResolvedValue({ activeOrgId: "org-123", userId: "u1" }),
}));

vi.mock("@/lib/prisma", () => ({
  default: prismaMock,
  basePrisma: prismaMock,
}));

vi.mock("../src/modules/core/services/notification.service", () => ({
  notificationService: mockNotificationService,
}));

import { taskController } from "../src/modules/pm/controllers/task.controller";

function createRes() {
  const res: unknown = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("taskController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createTask", () => {
    it("creates task successfully", async () => {
      prismaMock.taskStatus.findFirst.mockResolvedValueOnce({ id: "status-1" });
      prismaMock.sprint.findFirst.mockResolvedValueOnce({ id: "sprint-1" });
      prismaMock.epic.findFirst.mockResolvedValueOnce({ id: "epic-1" });
      prismaMock.milestone.findFirst.mockResolvedValueOnce({
        id: "milestone-1",
      });

      const createdTask = {
        id: "task-1",
        title: "New Task",
        organizationId: "org-123",
      };
      prismaMock.task.create.mockResolvedValueOnce(createdTask);

      const req: unknown = {
        params: { projectId: "p1" },
        body: {
          title: "New Task",
          statusId: "550e8400-e29b-41d4-a716-446655440001",
          sprintId: "550e8400-e29b-41d4-a716-446655440002",
          epicId: "550e8400-e29b-41d4-a716-446655440003",
          milestoneId: "550e8400-e29b-41d4-a716-446655440004",
        },
      };
      const res = createRes();

      await (taskController.createTask as unknown)(req, res);

      expect(prismaMock.task.create).toHaveBeenCalled();
      expect(mockNotificationService.handleTaskCreated).toHaveBeenCalledWith(
        "task-1",
        "user-123",
      );
    });
  });

  describe("getTasks", () => {
    it("fetches tasks successfully", async () => {
      prismaMock.task.findMany.mockResolvedValueOnce([{ id: "task-1" }]);

      const req: unknown = {
        params: { projectId: "p1" },
        query: { search: "test" },
      };
      const res = createRes();

      await (taskController.getTasks as unknown)(req, res);

      expect(prismaMock.task.findMany).toHaveBeenCalled();
    });
  });

  describe("getTask", () => {
    it("fetches single task details", async () => {
      prismaMock.task.findUnique.mockResolvedValueOnce({
        id: "task-1",
        projectId: "p1",
      });

      const req: unknown = { params: { id: "task-1" } };
      const res = createRes();

      await (taskController.getTask as unknown)(req, res);

      expect(prismaMock.task.findUnique).toHaveBeenCalled();
    });

    it("throws NotFoundException if task not found", async () => {
      prismaMock.task.findUnique.mockResolvedValueOnce(null);

      const req: unknown = { params: { id: "task-1" } };
      const res = createRes();

      await expect(
        (taskController.getTask as unknown)(req, res),
      ).rejects.toThrow("Task not found");
    });
  });

  describe("updateTask", () => {
    it("updates task details and handles status transitions", async () => {
      const existing = {
        id: "task-1",
        projectId: "p1",
        statusId: "status-1",
        status: { name: "To Do" },
        assigneeId: null,
      };
      prismaMock.task.findUnique.mockResolvedValue(existing);
      prismaMock.taskStatus.findFirst.mockResolvedValueOnce({
        id: "status-done",
        category: "done",
      });
      prismaMock.subtask.count.mockResolvedValueOnce(0); // no incomplete subtasks
      prismaMock.task.update.mockResolvedValueOnce({ id: "task-1" });

      const req: unknown = {
        params: { id: "task-1" },
        body: { statusId: "550e8400-e29b-41d4-a716-446655440002" },
      };
      const res = createRes();

      await (taskController.updateTask as unknown)(req, res);

      expect(prismaMock.task.update).toHaveBeenCalled();
      expect(mockNotificationService.handleTaskUpdated).toHaveBeenCalled();
    });
    it("completes all incomplete subtasks when transitioning to Done", async () => {
      const existing = {
        id: "task-1",
        projectId: "p1",
        statusId: "status-1",
        status: { name: "To Do" },
      };
      prismaMock.task.findUnique.mockResolvedValue(existing);
      prismaMock.taskStatus.findFirst.mockResolvedValue({
        id: "550e8400-e29b-41d4-a716-446655440002",
        category: "done",
      });
      prismaMock.task.updateMany.mockResolvedValueOnce({ count: 5 });
      prismaMock.task.update.mockResolvedValueOnce({
        ...existing,
        statusId: "550e8400-e29b-41d4-a716-446655440002",
      });

      const req: unknown = {
        params: { id: "task-1" },
        body: { statusId: "550e8400-e29b-41d4-a716-446655440002" },
      };
      const res = createRes();

      await (taskController.updateTask as unknown)(req, res);

      expect(prismaMock.task.updateMany).toHaveBeenCalledWith({
        where: {
          parentTaskId: "task-1",
          status: { category: { not: "done" } },
        },
        data: { statusId: "550e8400-e29b-41d4-a716-446655440002" },
      });
      expect(res.json).toHaveBeenCalled();
    });
  });

  describe("deleteTask", () => {
    it("deletes task successfully", async () => {
      prismaMock.task.findUnique.mockResolvedValue({
        id: "task-1",
        projectId: "p1",
        title: "Task 1",
      });

      const req: unknown = { params: { id: "task-1" } };
      const res = createRes();

      await (taskController.deleteTask as unknown)(req, res);

      expect(prismaMock.task.delete).toHaveBeenCalled();
    });
  });

  describe("restoreTask & forceDeleteTask", () => {
    it("restores task successfully", async () => {
      prismaMock.task.findUniqueWithTrashed.mockResolvedValue({
        id: "task-1",
        projectId: "p1",
      });
      prismaMock.task.restore.mockResolvedValue({ id: "task-1" });

      const req: unknown = { params: { id: "task-1" } };
      const res = createRes();

      await (taskController.restoreTask as unknown)(req, res);

      expect(prismaMock.task.restore).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "PMTask restored successfully",
        }),
      );
    });

    it("permanently deletes task successfully", async () => {
      prismaMock.task.findUniqueWithTrashed.mockResolvedValue({
        id: "task-1",
        projectId: "p1",
      });
      prismaMock.task.forceDelete.mockResolvedValue({ id: "task-1" });

      const req: unknown = { params: { id: "task-1" } };
      const res = createRes();

      await (taskController.forceDeleteTask as unknown)(req, res);

      expect(prismaMock.task.forceDelete).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "PMTask permanently deleted",
        }),
      );
    });
  });
});
