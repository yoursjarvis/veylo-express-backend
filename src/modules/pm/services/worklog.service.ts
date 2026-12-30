import prisma from "@/lib/prisma";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "@/utils/app-error";

function formatDurationLabel(hours: number): string {
  const totalMinutes = Math.round(hours * 60);
  if (totalMinutes <= 0) return "< 1m";
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function stripHtmlTags(input?: string | null): string {
  if (!input) return "";
  return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export const workLogService = {
  async createWorkLog(
    taskId: string,
    userId: string,
    data: {
      hoursLogged: number;
      loggedAt?: string;
      description?: string | null;
    },
  ) {
    if (data.hoursLogged <= 0) {
      throw new BadRequestException("Hours logged must be greater than zero");
    }

    const task = await prisma.pMTask.findUnique({
      where: { id: taskId },
    });
    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    const workLog = await prisma.workLog.create({
      data: {
        taskId,
        userId,
        hoursLogged: data.hoursLogged,
        loggedAt: data.loggedAt ? new Date(data.loggedAt) : new Date(),
        description: data.description,
        organizationId: task.organizationId,
      },
    });

    const duration = formatDurationLabel(data.hoursLogged);
    const note = stripHtmlTags(data.description);
    const summary = note ? `${duration} — ${note.slice(0, 120)}` : duration;

    await prisma.taskActivity.create({
      data: {
        taskId,
        userId,
        organizationId: task.organizationId,
        action: "time_logged",
        oldValue: null,
        newValue: summary,
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, image: true },
    });

    return {
      ...workLog,
      user: user ?? null,
    };
  },

  async getTaskWorkLogs(taskId: string) {
    const task = await prisma.pMTask.findUnique({
      where: { id: taskId },
    });
    if (!task) {
      throw new NotFoundException("PMTask not found");
    }

    const logs = await prisma.workLog.findMany({
      where: { taskId },
      orderBy: { loggedAt: "desc" },
    });

    const userIds = Array.from(new Set(logs.map((l) => l.userId).filter(Boolean)));
    const users =
      userIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true, image: true },
          })
        : [];
    const userMap = new Map(users.map((u) => [u.id, u]));

    return logs.map((log) => ({
      ...log,
      user: userMap.get(log.userId) ?? null,
    }));
  },

  async getProjectWorkLogs(projectId: string) {
    const project = await prisma.pMProject.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException("PMProject not found");
    }

    return prisma.workLog.findMany({
      where: {
        task: {
          projectId,
        },
      },
      include: {
        task: {
          select: { id: true, title: true, taskKey: true },
        },
      },
      orderBy: { loggedAt: "desc" },
    });
  },

  async updateWorkLog(
    workLogId: string,
    userId: string,
    data: {
      hoursLogged?: number;
      loggedAt?: string;
      description?: string | null;
    },
  ) {
    const workLog = await prisma.workLog.findUnique({
      where: { id: workLogId },
    });
    if (!workLog) {
      throw new NotFoundException("Work log not found");
    }

    if (workLog.userId !== userId) {
      throw new ForbiddenException("You cannot edit someone else's work log");
    }

    if (data.hoursLogged !== undefined && data.hoursLogged <= 0) {
      throw new BadRequestException("Hours logged must be greater than zero");
    }

    const updateData: Record<string, number | Date | string | null> = {};
    if (data.hoursLogged !== undefined)
      updateData.hoursLogged = data.hoursLogged;
    if (data.loggedAt !== undefined)
      updateData.loggedAt = new Date(data.loggedAt);
    if (data.description !== undefined)
      updateData.description = data.description;

    const updated = await prisma.workLog.update({
      where: { id: workLogId },
      data: updateData,
    });

    await prisma.taskActivity.create({
      data: {
        taskId: workLog.taskId,
        userId,
        organizationId: workLog.organizationId,
        action: "time_updated",
        oldValue: formatDurationLabel(workLog.hoursLogged),
        newValue: formatDurationLabel(updated.hoursLogged),
      },
    });

    return updated;
  },

  async deleteWorkLog(workLogId: string, userId: string) {
    const workLog = await prisma.workLog.findUnique({
      where: { id: workLogId },
    });
    if (!workLog) {
      throw new NotFoundException("Work log not found");
    }

    if (workLog.userId !== userId) {
      throw new ForbiddenException("You cannot delete someone else's work log");
    }

    await prisma.workLog.delete({
      where: { id: workLogId },
    });

    await prisma.taskActivity.create({
      data: {
        taskId: workLog.taskId,
        userId,
        organizationId: workLog.organizationId,
        action: "time_deleted",
        oldValue: formatDurationLabel(workLog.hoursLogged),
        newValue: null,
      },
    });
  },
};
