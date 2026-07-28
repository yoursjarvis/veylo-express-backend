import prisma from "@/lib/prisma";

export const sprintRepository = {
  async create(data: {
    name: string;
    goal?: string | null;
    projectId: string;
    organizationId: string;
    startDate?: Date | null;
    endDate?: Date | null;
    status: string;
  }) {
    return prisma.pMSprint.create({
      data,
    });
  },

  async findByProjectId(projectId: string) {
    return prisma.pMSprint.findMany({
      where: { projectId },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  },

  async findById(id: string) {
    return prisma.pMSprint.findUnique({
      where: { id },
    });
  },

  async findByIdWithTasks(id: string) {
    return prisma.pMSprint.findUnique({
      where: { id },
      include: {
        tasks: {
          include: {
            status: true,
          },
        },
      },
    });
  },

  async findFirstActiveByProjectId(projectId: string) {
    return prisma.pMSprint.findFirst({
      where: { projectId, status: "active" },
    });
  },

  async findSprintInProject(id: string, projectId: string) {
    return prisma.pMSprint.findFirst({
      where: { id, projectId },
    });
  },

  async findUncompletedTasksInSprint(sprintId: string) {
    return prisma.pMTask.findMany({
      where: {
        sprintId,
        deletedAt: null,
        status: {
          category: { not: "done" },
        },
      },
    });
  },

  async updateTasksSprint(taskIds: string[], destSprintId: string | null) {
    return prisma.pMTask.updateMany({
      where: { id: { in: taskIds } },
      data: { sprintId: destSprintId },
    });
  },

  async createTaskActivities(
    logPayloads: {
      taskId: string;
      userId: string;
      organizationId: string;
      action: string;
      oldValue?: string;
      newValue?: string;
    }[],
  ) {
    return prisma.taskActivity.createMany({
      data: logPayloads,
    });
  },

  async update(id: string, data: Record<string, unknown>) {
    return prisma.pMSprint.update({
      where: { id },
      data,
    });
  },

  async delete(id: string) {
    return prisma.pMSprint.delete({
      where: { id },
    });
  },

  async findByIdWithTrashed(id: string) {
    return prisma.pMSprint.findUniqueWithTrashed({
      where: { id },
    });
  },

  async restore(id: string) {
    return prisma.pMSprint.restore({
      where: { id },
    });
  },

  async forceDelete(id: string) {
    return prisma.pMSprint.forceDelete({
      where: { id },
    });
  },
};
