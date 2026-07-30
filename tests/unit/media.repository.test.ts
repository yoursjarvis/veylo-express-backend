import { describe, it, expect } from "vitest";

import { mediaRepository } from "@/modules/core/repositories/media.repository";

import { prismaMock } from "../../tests/helpers/db";

describe("MediaRepository", () => {
  it("should update user avatar", async () => {
    prismaMock.user.update.mockResolvedValueOnce({
      id: "user-1",
      image: "avatar-url",
    });
    const result = await mediaRepository.updateUserAvatar(
      "user-1",
      "avatar-url",
    );
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { image: "avatar-url" },
    });
    expect(result.image).toBe("avatar-url");
  });

  it("should find org member", async () => {
    prismaMock.userOrganization.findFirst.mockResolvedValueOnce({
      id: "member-1",
      userId: "user-1",
      organizationId: "org-1",
    });
    const result = await mediaRepository.findOrgMember("org-1", "user-1");
    expect(prismaMock.userOrganization.findFirst).toHaveBeenCalledWith({
      where: { organizationId: "org-1", userId: "user-1" },
    });
    expect(result?.id).toBe("member-1");
  });

  it("should find project by id", async () => {
    prismaMock.pMProject.findUnique.mockResolvedValueOnce({ id: "proj-1" });
    const result = await mediaRepository.findProjectById("proj-1");
    expect(prismaMock.pMProject.findUnique).toHaveBeenCalledWith({
      where: { id: "proj-1" },
    });
    expect(result?.id).toBe("proj-1");
  });

  it("should update project icon", async () => {
    prismaMock.pMProject.update.mockResolvedValueOnce({
      id: "proj-1",
      icon: "icon-url",
    });
    const result = await mediaRepository.updateProjectIcon(
      "proj-1",
      "icon-url",
    );
    expect(prismaMock.pMProject.update).toHaveBeenCalledWith({
      where: { id: "proj-1" },
      data: { icon: "icon-url" },
    });
    expect(result.icon).toBe("icon-url");
  });
});
