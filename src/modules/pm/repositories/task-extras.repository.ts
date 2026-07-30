import prisma from "@/lib/prisma";

export const taskExtrasRepository = {
  async findTaskById(id: string) {
    return prisma.pMTask.findUnique({
      where: { id },
    });
  },

  // --- TASK STATUS ---
  async findStatusByNameAndProjectId(name: string, projectId: string) {
    return prisma.taskStatus.findFirst({
      where: { projectId, name },
    });
  },

  async createStatus(data: {
    name: string;
    category: "backlog" | "todo" | "in_progress" | "done";
    order: number;
    projectId: string;
    organizationId: string;
    color?: string;
    progressWeight?: number;
  }) {
    return prisma.taskStatus.create({
      data,
    });
  },

  async findStatusesByProjectId(projectId: string) {
    return prisma.taskStatus.findMany({
      where: { projectId },
      orderBy: { order: "asc" },
    });
  },

  async findStatusById(id: string) {
    return prisma.taskStatus.findUnique({
      where: { id },
    });
  },

  async updateStatus(id: string, data: Record<string, unknown>) {
    return prisma.taskStatus.update({
      where: { id },
      data,
    });
  },

  async countTasksWithStatus(statusId: string) {
    return prisma.pMTask.count({
      where: { statusId, deletedAt: null },
    });
  },

  async deleteStatus(id: string) {
    return prisma.taskStatus.delete({
      where: { id },
    });
  },

  async findStatusByIdWithTrashed(id: string) {
    return prisma.taskStatus.findUniqueWithTrashed({
      where: { id },
    });
  },

  async restoreStatus(id: string) {
    return prisma.taskStatus.restore({
      where: { id },
    });
  },

  async forceDeleteStatus(id: string) {
    return prisma.taskStatus.forceDelete({
      where: { id },
    });
  },

  // --- SUBTASKS ---
  async createSubtask(data: {
    title: string;
    taskKey: string;
    parentTaskId: string;
    organizationId: string;
    projectId: string;
    statusId: string;
    creatorId: string;
    assigneeId?: string | null;
  }) {
    return prisma.pMTask.create({
      data: {
        taskKey: data.taskKey,
        title: data.title,
        parentTaskId: data.parentTaskId,
        organizationId: data.organizationId,
        projectId: data.projectId,
        statusId: data.statusId,
        creatorId: data.creatorId,
        assigneeId: data.assigneeId,
        type: "subtask",
      },
    });
  },

  async findSubtaskById(id: string) {
    return prisma.pMTask.findUnique({
      where: { id },
      include: { parentTask: true, status: true },
    });
  },

  async updateSubtask(id: string, data: Record<string, unknown>) {
    return prisma.pMTask.update({
      where: { id },
      data,
    });
  },

  async deleteSubtask(id: string) {
    return prisma.pMTask.delete({
      where: { id },
    });
  },

  // --- TASK ACTIVITY ---
  async createTaskActivity(data: {
    taskId: string;
    userId: string;
    organizationId: string;
    action: string;
    newValue?: string;
    oldValue?: string;
  }) {
    return prisma.taskActivity.create({
      data,
    });
  },

  // --- COMMENTS ---
  async createComment(data: {
    content: string;
    taskId: string;
    userId: string;
    organizationId: string;
    parentId?: string | null;
  }) {
    return prisma.comment.create({
      data,
    });
  },

  async findCommentById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      include: { task: true },
    });
  },

  async deleteComment(id: string) {
    return prisma.comment.delete({
      where: { id },
    });
  },

  async findCommentByIdWithTrashed(id: string) {
    return prisma.comment.findUniqueWithTrashed({
      where: { id },
      include: { task: true },
    });
  },

  async restoreComment(id: string) {
    return prisma.comment.restore({
      where: { id },
    });
  },

  async forceDeleteComment(id: string) {
    return prisma.comment.forceDelete({
      where: { id },
    });
  },

  async updateComment(id: string, content: string) {
    return prisma.comment.update({
      where: { id },
      data: { content, isEdited: true },
    });
  },

  // --- ORG MEMBERSHIP FOR COMMENT DELETE AUTH ---
  async findOrgMember(organizationId: string, userId: string) {
    return prisma.userOrganization.findFirst({
      where: {
        organizationId,
        userId,
      },
    });
  },

  async findWorkspaceMember(organizationId: string, userId: string) {
    return this.findOrgMember(organizationId, userId);
  },

  // --- CUSTOM FIELDS ---
  async findCustomFieldByName(name: string, projectId: string) {
    return prisma.customFieldDefinition.findFirst({
      where: { projectId, name },
    });
  },

  async createCustomField(data: {
    name: string;
    type: "text" | "number" | "date" | "select" | "checkbox";
    options?: string[] | null;
    projectId: string;
    organizationId: string;
  }) {
    return prisma.customFieldDefinition.create({
      data: {
        name: data.name,
        type: data.type,
        options: data.options ?? undefined,
        projectId: data.projectId,
        organizationId: data.organizationId,
      },
    });
  },

  async findCustomFieldsByProjectId(projectId: string) {
    return prisma.customFieldDefinition.findMany({
      where: { projectId },
      orderBy: { createdAt: "asc" },
    });
  },

  async findCustomFieldById(id: string) {
    return prisma.customFieldDefinition.findUnique({
      where: { id },
    });
  },

  async deleteCustomField(id: string) {
    return prisma.customFieldDefinition.delete({
      where: { id },
    });
  },

  async findCustomFieldByIdWithTrashed(id: string) {
    return prisma.customFieldDefinition.findUniqueWithTrashed({
      where: { id },
    });
  },

  async restoreCustomField(id: string) {
    return prisma.customFieldDefinition.restore({
      where: { id },
    });
  },

  async forceDeleteCustomField(id: string) {
    return prisma.customFieldDefinition.forceDelete({
      where: { id },
    });
  },

  // --- REACTIONS ---
  async findCommentReactions(commentId: string, emoji: string) {
    return prisma.commentReaction.findMany({
      where: { commentId, emoji },
      orderBy: { createdAt: "asc" },
    });
  },

  async findCommentReaction(commentId: string, userId: string, emoji: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { organizationId: true },
    });
    if (!comment) return null;
    return prisma.commentReaction.findUnique({
      where: {
        commentId_userId_emoji_organizationId: {
          commentId,
          userId,
          emoji,
          organizationId: comment.organizationId,
        },
      },
    });
  },

  async deleteCommentReaction(id: string) {
    return prisma.commentReaction.delete({
      where: { id },
    });
  },

  async createCommentReaction(
    commentId: string,
    userId: string,
    emoji: string,
  ) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { organizationId: true },
    });
    if (!comment) throw new Error("Comment not found");
    return prisma.commentReaction.create({
      data: {
        commentId,
        userId,
        emoji,
        organizationId: comment.organizationId,
      },
    });
  },
};
