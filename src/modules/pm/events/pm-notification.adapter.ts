import { notificationService } from "@/modules/core/services/notification.service";

export const pmNotificationAdapter = {
  async createInAppNotification(data: Parameters<typeof notificationService.createInAppNotification>[0]) {
    return notificationService.createInAppNotification(data);
  },
  async handleTaskCreated(taskId: string, creatorId: string) {
    return notificationService.handleTaskCreated(taskId, creatorId);
  },
  async handleTaskUpdated(taskId: string, updaterId: string, oldTask: Record<string, unknown>) {
    return notificationService.handleTaskUpdated(taskId, updaterId, oldTask);
  },
  async handleCommentAdded(commentId: string, userId: string) {
    return (notificationService as any).handleCommentAdded?.(commentId, userId);
  },
  async handleCommentReaction(reactionId: string) {
    return (notificationService as any).handleCommentReaction?.(reactionId);
  },
  async handleAddedToProject(projectId: string, adderId: string, userIds: string[]) {
    return (notificationService as any).handleAddedToProject?.(projectId, adderId, userIds);
  },
};
