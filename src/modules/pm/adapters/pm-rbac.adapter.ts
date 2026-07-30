import { rbacService } from "@/modules/admin/services/rbac.service";

export const pmRbacAdapter = {
  async authorize(
    userId: string,
    permission: string,
    context: { organizationId?: string; projectId?: string; taskId?: string },
  ): Promise<boolean> {
    return rbacService.authorize(userId, permission, context);
  },
};
