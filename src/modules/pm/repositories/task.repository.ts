import prisma from "@/lib/prisma";

import { Prisma } from "../../../../generated/prisma/client.js";

export const taskRepository = {
  async findTaskById(taskId: string) {
    return prisma.pMTask.findUnique({
      where: { id: taskId },
    });
  },

  async findTaskDetails(taskId: string) {
    const task = await prisma.pMTask.findUnique({
      where: { id: taskId },
      include: {
        status: true,
        epic: true,
        milestone: true,
        labels: {
          include: {
            label: true,
          },
        },
        subtasks: {
          include: {
            status: true,
          },
          orderBy: { createdAt: "asc" },
        },
        blockingDependencies: {
          include: {
            blockedTask: {
              select: { id: true, title: true, taskKey: true, statusId: true },
            },
          },
        },
        blockedByDependencies: {
          include: {
            blockingTask: {
              select: { id: true, title: true, taskKey: true, statusId: true },
            },
          },
        },
        comments: {
          where: { deletedAt: null },
          include: {
            reactions: {
              select: {
                id: true,
                emoji: true,
                userId: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        activityLogs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!task) return null;

    const relatedUserIds = Array.from(
      new Set([
        ...task.activityLogs.map((a) => a.userId),
        ...task.comments.map((c) => c.userId),
      ].filter(Boolean)),
    );
    const relatedUsers =
      relatedUserIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: relatedUserIds } },
            select: { id: true, name: true, email: true, image: true },
          })
        : [];
    const relatedUserMap = new Map(relatedUsers.map((u) => [u.id, u]));

    return {
      ...task,
      comments: task.comments.map((comment) => ({
        ...comment,
        user: relatedUserMap.get(comment.userId) ?? null,
      })),
      activityLogs: task.activityLogs.map((activity) => ({
        ...activity,
        user: relatedUserMap.get(activity.userId) ?? null,
      })),
    };
  },

  async findTaskWithRelations(taskId: string) {
    return prisma.pMTask.findUnique({
      where: { id: taskId },
      include: {
        status: true,
        sprint: true,
        epic: true,
        milestone: true,
      },
    });
  },

  findTaskStatusById(statusId: string, projectId: string) {
    return prisma.taskStatus.findFirst({
      where: { id: statusId, projectId },
    });
  },

  findSprintById(sprintId: string, projectId: string) {
    return prisma.pMSprint.findFirst({
      where: { id: sprintId, projectId },
    });
  },

  findEpicById(epicId: string, projectId: string) {
    return prisma.epic.findFirst({
      where: { id: epicId, projectId },
    });
  },

  findMilestoneById(milestoneId: string, projectId: string) {
    return prisma.milestone.findFirst({
      where: { id: milestoneId, projectId },
    });
  },

  async incrementTaskSequence(projectId: string) {
    return prisma.pMProject.update({
      where: { id: projectId },
      data: { taskSequence: { increment: 1 } },
      select: { projectKey: true, taskSequence: true },
    });
  },

  createTask(data: Prisma.PMTaskUncheckedCreateInput) {
    return prisma.pMTask.create({
      data,
      include: {
        status: true,
        epic: true,
        milestone: true,
        labels: {
          include: {
            label: true,
          },
        },
      },
    });
  },

  getTasks(whereClause: Prisma.PMTaskWhereInput) {
    return prisma.pMTask.findMany({
      where: whereClause,
      include: {
        status: true,
        epic: true,
        milestone: true,
        sprint: true,
        labels: {
          include: {
            label: true,
          },
        },
        _count: {
          select: { subtasks: true, comments: true },
        },
        subtasks: {
          include: {
            status: true,
          },
          orderBy: [{ position: "asc" }, { createdAt: "desc" }],
        },
        blockedByDependencies: {
          include: {
            blockingTask: {
              select: { id: true, title: true, taskKey: true, statusId: true },
            },
          },
        },
        blockingDependencies: {
          include: {
            blockedTask: {
              select: { id: true, title: true, taskKey: true, statusId: true },
            },
          },
        },
      },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    });
  },

  countIncompleteSubtasks(taskId: string) {
    return prisma.pMTask.count({
      where: { parentTaskId: taskId, status: { category: { not: "done" } } },
    });
  },

  async completeAllSubtasks(taskId: string, projectId: string) {
    const doneStatus = await prisma.taskStatus.findFirst({
      where: { projectId, category: "done" },
    });
    if (doneStatus) {
      return prisma.pMTask.updateMany({
        where: { parentTaskId: taskId, status: { category: { not: "done" } } },
        data: { statusId: doneStatus.id },
      });
    }
    return { count: 0 };
  },

  findUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
    });
  },

  updateTask(taskId: string, updateData: Prisma.PMTaskUncheckedUpdateInput) {
    return prisma.pMTask.update({
      where: { id: taskId },
      data: updateData,
      include: {
        status: true,
        epic: true,
        milestone: true,
        labels: {
          include: {
            label: true,
          },
        },
      },
    });
  },

  deleteTask(taskId: string) {
    return prisma.pMTask.delete({
      where: { id: taskId },
    });
  },

  findTaskByIdWithTrashed(taskId: string) {
    return prisma.pMTask.findUniqueWithTrashed({
      where: { id: taskId },
    });
  },

  restoreTask(taskId: string) {
    return prisma.pMTask.restore({
      where: { id: taskId },
    });
  },

  forceDeleteTask(taskId: string) {
    return prisma.pMTask.forceDelete({
      where: { id: taskId },
    });
  },

  createTaskActivity(data: {
    taskId: string;
    userId: string;
    organizationId: string;
    action: string;
    oldValue: string | null;
    newValue: string | null;
  }) {
    return prisma.taskActivity.create({
      data,
    });
  },

  findProjectById(projectId: string) {
    return prisma.pMProject.findUnique({
      where: { id: projectId },
    });
  },

  findMember(organizationId: string, userId: string) {
    return prisma.userOrganization.findFirst({
      where: {
        organizationId,
        userId,
      },
    });
  },

  findWorkspaceMember(organizationId: string | null, userId: string) {
    if (!organizationId) return null;
    return this.findMember(organizationId, userId);
  },
};
