import prisma from "@/lib/prisma";

export const notificationRepository = {
  // Controller database access
  async getNotifications(recipientId: string) {
    const notifications = await prisma.notification.findMany({
      where: { recipientId },
      orderBy: { createdAt: "desc" },
    });
    const senderIds = Array.from(
      new Set(notifications.map((n) => n.senderId).filter((id): id is string => Boolean(id)))
    );
    const senders = await prisma.user.findMany({
      where: { id: { in: senderIds } },
      select: { id: true, name: true, image: true },
    });
    const senderMap = new Map(senders.map((s) => [s.id, s]));
    return notifications.map((n) => ({
      ...n,
      sender: n.senderId ? senderMap.get(n.senderId) || null : null,
    }));
  },

  async findById(id: string) {
    return prisma.notification.findUnique({
      where: { id },
    });
  },

  async markAsRead(id: string) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  },

  async markAllAsRead(recipientId: string) {
    return prisma.notification.updateMany({
      where: { recipientId, isRead: false },
      data: { isRead: true },
    });
  },

  // Service database access
  async findActiveSlackWebhooks(projectId: string) {
    return prisma.slackWebhook.findMany({
      where: { projectId, isActive: true },
    });
  },

  async createNotification(data: {
    recipientId: string;
    senderId?: string | null;
    taskId?: string | null;
    projectId?: string | null;
    organizationId: string;
    type: string;
    title: string;
    message: string;
  }) {
    return prisma.notification.create({
      data: {
        recipientId: data.recipientId,
        senderId: data.senderId ?? null,
        taskId: data.taskId ?? null,
        projectId: data.projectId ?? null,
        organizationId: data.organizationId,
        type: data.type,
        title: data.title,
        message: data.message,
      },
    });
  },

  async findTaskForNotification(taskId: string) {
    return prisma.pMTask.findUnique({
      where: { id: taskId },
      include: {
        project: true,
        status: true,
      },
    });
  },

  async findUserName(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
  },

  async getUserPreferences(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { notificationPreferences: true },
    });
  },

  async findCommentForNotification(commentId: string) {
    return prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        task: {
          select: {
            id: true,
            title: true,
            projectId: true,
            organizationId: true,
            assigneeId: true,
          },
        },
        parent: {
          select: {
            userId: true,
          },
        },
      },
    });
  },

  async findProjectMembers(projectId: string) {
    return prisma.projectMember.findMany({
      where: { projectId },
    });
  },

  async findProjectForNotification(projectId: string) {
    return prisma.pMProject.findUnique({
      where: { id: projectId },
      select: { id: true, title: true, organizationId: true },
    });
  },

  async findReactionForNotification(reactionId: string) {
    return prisma.commentReaction.findUnique({
      where: { id: reactionId },
      include: {
        comment: {
          include: {
            task: {
              select: {
                id: true,
                title: true,
                organizationId: true,
              },
            },
          },
        },
      },
    });
  },
};
