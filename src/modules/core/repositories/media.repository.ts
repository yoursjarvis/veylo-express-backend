import prisma from "@/lib/prisma";

export const mediaRepository = {
  async updateUserAvatar(userId: string, url: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { image: url },
    });
  },

  async findOrgMember(organizationId: string, userId: string) {
    return prisma.userOrganization.findFirst({
      where: {
        organizationId,
        userId,
      },
    });
  },
  async findProjectById(projectId: string) {
    return prisma.pMProject.findUnique({
      where: { id: projectId },
    });
  },

  async updateProjectIcon(projectId: string, url: string) {
    return prisma.pMProject.update({
      where: { id: projectId },
      data: { icon: url },
    });
  },
};
