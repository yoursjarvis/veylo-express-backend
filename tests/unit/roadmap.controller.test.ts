import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock } from "../helpers/db";
import { pmRoadmapController } from "@/modules/pm/controllers/roadmap.controller";

describe("PMRoadmapController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function createMockRes() {
    const res: any = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  }

  it("returns 400 if orgId is missing", async () => {
    const req: any = { query: {}, userOrg: undefined };
    const res = createMockRes();

    await pmRoadmapController.getRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "orgId is required" });
  });

  it("fetates epics roadmap using req.userOrg.organizationId", async () => {
    const req: any = {
      query: {},
      userOrg: { organizationId: "org-100" },
    };
    const res = createMockRes();
    const mockEpics = [
      { id: "epic-1", title: "Epic 1", project: { id: "p1" }, tasks: [] },
    ];
    prismaMock.epic.findMany.mockResolvedValueOnce(mockEpics as any);

    await pmRoadmapController.getRoadmap(req, res);

    expect(prismaMock.epic.findMany).toHaveBeenCalledWith({
      where: { organizationId: "org-100", deletedAt: null },
      include: {
        project: true,
        tasks: true,
      },
    });
    expect(res.json).toHaveBeenCalledWith({ data: mockEpics });
  });

  it("fetches epics roadmap using req.query.orgId", async () => {
    const req: any = {
      query: { orgId: "org-200" },
      userOrg: undefined,
    };
    const res = createMockRes();
    const mockEpics = [
      { id: "epic-2", title: "Epic 2", project: { id: "p2" }, tasks: [] },
    ];
    prismaMock.epic.findMany.mockResolvedValueOnce(mockEpics as any);

    await pmRoadmapController.getRoadmap(req, res);

    expect(prismaMock.epic.findMany).toHaveBeenCalledWith({
      where: { organizationId: "org-200", deletedAt: null },
      include: {
        project: true,
        tasks: true,
      },
    });
    expect(res.json).toHaveBeenCalledWith({ data: mockEpics });
  });
});
