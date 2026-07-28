# Soft Links & Cross-Domain Data Stitching Analysis

## 1. Executive Summary

As part of the migration of the Express backend database schema (`prisma/schema.prisma`) to a **Modular Monolith architecture**, direct relational foreign key joins between the **Core Module** (`Organization`, `User`) and the **Project Management (PM) Domain Module** (`PMTask`, `PMProject`, `ProjectDoc`, `Comment`, `WorkLog`, `Portfolio`, `ProjectMember`, etc.) have been completely removed.

In place of foreign key constraints and Prisma `@relation` fields, cross-domain references are now stored as **Soft Links**—unconstrained UUID fields in domain models (e.g. `organizationId`, `creatorId`, `assigneeId`, `reporterId`, `ownerId`, `createdBy`, `updatedBy`, `userId`).

Because these `@relation` fields no longer exist in the Prisma schema, generated Prisma Client types no longer support `include` or `select` options for core models within domain model queries (e.g., `include: { user: true }`, `include: { assignee: true }`, `include: { creator: true }`, `include: { owner: true }`). Attempting to use these generates ~262 TypeScript compilation errors across 49 files in the codebase.

To maintain feature parity without violating module boundaries or generating invalid SQL/type errors, all cross-domain data fetching must now follow an **in-memory data stitching pattern**: domain records are fetched first from the domain repositories, unique soft-link IDs are collected, core entity records (`User`, `Organization`) are fetched in batch, and results are stitched together in memory before returning responses.

---

## 2. Prisma Schema Breakdown: Core vs. Domain Models

### 2.1 Core Models
Core models manage authentication, identity, organization tenancy, system roles, permissions, audit logs, and notifications.

| Core Model | Key Identifier | Soft Links Held | Direct Relations Supported |
|------------|----------------|-----------------|----------------------------|
| `User` | `id` (UUID) | None | `userOrgs`, `sessions`, `accounts`, `members`, `invitations`, `auditLogs`, `notifications` |
| `Organization` | `id` (UUID) | `ownerId` -> `User.id` | `owner`, `members`, `userOrgs`, `teams`, `invitations`, `roles`, `auditLogs`, `media` |
| `UserOrganization` | `id` (UUID) | `userId`, `organizationId` | `user`, `organization`, `moduleRoles` |
| `Member` | `id` (UUID) | `userId`, `organizationId` | `user`, `organization` |
| `Team` / `TeamMember` | `id` (UUID) | `userId`, `orgId` | `user`, `organization` |
| `AuditLog` | `id` (UUID) | `userId`, `organizationId` | `user`, `organization` |
| `Notification` | `id` (UUID) | `recipientId`, `senderId`, `organizationId` | `recipient`, `sender`, `organization` |

### 2.2 Domain Models (Project Management / PM)
All PM domain models retain soft links (`organizationId`, `userId`, `creatorId`, `assigneeId`, `reporterId`, `ownerId`, `createdBy`, `updatedBy`) to Core entities, but **have NO `@relation` fields** to `User` or `Organization`.

| PM Domain Model | Soft-Link Foreign Key Fields | Target Core Model | Removed Prisma Relation |
|-----------------|------------------------------|-------------------|-------------------------|
| `PMProject` | `organizationId`, `ownerId` | `Organization`, `User` | `organization`, `owner` |
| `ProjectMember` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `PMTask` | `organizationId`, `creatorId`, `assigneeId`, `reporterId` | `Organization`, `User` | `organization`, `creator`, `assignee`, `reporter` |
| `Comment` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `CommentReaction` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `TaskActivity` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `WorkLog` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `ProjectDoc` | `organizationId`, `createdBy`, `updatedBy` | `Organization`, `User` | `organization`, `creator`, `updater` |
| `ProjectDocPermission` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `ProjectDocComment` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `ProjectDocCommentReaction` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `ProjectDocVersion` | `organizationId`, `createdBy` | `Organization`, `User` | `organization`, `creator` |
| `ProjectDocActivity` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `ProjectDocFavorite` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `KpiLedgerEntry` | `organizationId`, `userId` | `Organization`, `User` | `organization`, `user` |
| `Portfolio` | `organizationId`, `ownerId` | `Organization`, `User` | `organization`, `owner` |
| `PortfolioProject` | `organizationId` | `Organization` | `organization` |
| `Epic` | `organizationId` | `Organization` | `organization` |
| `Milestone` | `organizationId` | `Organization` | `organization` |
| `Label` / `TaskLabel` | `organizationId` | `Organization` | `organization` |
| `TaskStatus` | `organizationId` | `Organization` | `organization` |
| `PMSprint` | `organizationId` | `Organization` | `organization` |

---

## 3. Codebase Audit: Removed Relational Joins & Errors

The codebase was audited using static TypeScript compilation analysis (`npx tsc --noEmit`) and file pattern searches. Below is a comprehensive list of affected files and methods grouped by functional area.

### 3.1 PM Task & Activity Domain
- **`src/modules/pm/repositories/task.repository.ts`**:
  - `findTaskDetails`: Contains `include: { assignee: ..., reporter: ..., creator: ..., comments: { include: { user: ... } }, activityLogs: { include: { user: ... } }, subtasks: { include: { assignee: ..., reporter: ... } } }`.
  - `findTaskWithRelations`: Contains `include: { assignee: true, reporter: true }`.
  - `createTask`: Contains `include: { assignee: ..., reporter: ... }`.
  - `getTasks`: Contains `include: { assignee: ..., reporter: ..., subtasks: { include: { assignee: ... } } }`.
  - `updateTask`: Contains `include: { assignee: ..., reporter: ... }`.
  - Line 297: References purged `prisma.workspaceMember`.
- **`src/modules/pm/services/task.service.ts`**:
  - Accesses `existingTask.assignee.name`, `existingTask.reporter.name` directly assuming relation exists.
  - References `project.workspace.kpiEnabled` (purged workspace model).
- **`src/modules/pm/repositories/epic.repository.ts`**:
  - `findByIdWithTasks`: `tasks: { include: { assignee: ... } }`.
- **`src/modules/pm/repositories/sprint.repository.ts`**:
  - `findByIdWithTasks`: `tasks: { include: { assignee: ... } }`.
- **`src/modules/pm/repositories/task-extras.repository.ts`**:
  - `createComment`, `updateComment`: `include: { user: ... }`.
  - `findCommentReactions`: `include: { user: ... }`.
  - Line 207: References `prisma.workspaceMember`.

### 3.2 PM Project & Member Domain
- **`src/modules/pm/repositories/project.repository.ts`**:
  - `getProjects`, `getOrgProjects`, `getProjectDetails`, `getProjectMembers`: All use `members: { include: { user: ... } }` or `include: { user: ... }`.
  - Line 17, 386: References `prisma.workspace` and `prisma.workspaceMember`.
- **`src/modules/pm/services/project.service.ts`**:
  - References `workspace` fields on project output.

### 3.3 PM Document Domain
- **`src/modules/pm/repositories/doc.repository.ts`**:
  - `createDoc`, `findDocById`, `findDocByIdWithTrashed`, `updateDoc`, `getProjectDocs`, `searchDocs`, `getRecentDocs`, `getFavoritesAndPinned`: All use `include: { creator: ..., updater: ..., permissions: { include: { user: ... } } }`.
  - `createVersion`, `getVersions`, `findVersionById`: `include: { creator: ... }`.
  - `createComment`, `updateComment`, `getComments`: `include: { user: ..., reactions: { include: { user: ... } }, replies: { include: { user: ... } } }`.
  - `createActivity`, `getActivities`: `include: { user: ... }`.
  - `getDocPermissions`: `include: { user: ... }`.
- **`src/modules/pm/services/doc.service.ts`**:
  - Calls `docRepository` methods and expects `doc.creator`, `doc.updater`, `comment.user`, `permission.user`.

### 3.4 PM WorkLog Domain
- **`src/modules/pm/services/worklog.service.ts`**:
  - `createWorkLog`, `getTaskWorkLogs`, `getProjectWorkLogs`, `updateWorkLog`: All call `prisma.workLog` with `include: { user: ... }`.

### 3.5 PM Portfolio Domain
- **`src/modules/pm/services/portfolio.service.ts`**:
  - `getPortfolios`, `getPortfolioById`: Include `owner: { select: { id, name, email, image } }` on `Portfolio` and `owner` on nested `PMProject`.

### 3.6 PM KPI Domain
- **`src/modules/pm/controllers/kpi.controller.ts`**:
  - Line 191: Attempts `prisma.kpiLedgerEntry.findMany` with `include: { user: ... }`.

### 3.7 Seed Scripts & Routes (Secondary Compilation Errors)
- **`src/scripts/seed-docs.ts`**: Line 182: `include: { owner: true }` on `PMProject`.
- **`src/scripts/seed-templates.ts`**, **`src/scripts/seed-test-data.ts`**: References to `prisma.workspace` / `prisma.workspaceMember` and duplicate `organizationId` object properties.
- **Route Files** (`doc.routes.ts`, `objective.routes.ts`, `org.routes.ts`, `portfolio.routes.ts`, `project.routes.ts`, `rbac.routes.ts`, `task.routes.ts`, `index.ts`):
  - Duplicate `organizationId` object keys resulting from global search-and-replace during workspace purging.
  - Missing route/controller imports (`workspace.routes`, `workspace.controller`).

---

## 4. In-Memory Data Stitching Architecture & Requirements

To solve the soft links problem without introducing N+1 database query overhead, all cross-domain query logic must adopt a batching and stitching pattern.

### 4.1 Data Stitching Workflow
```
[ Client Request ]
       │
       ▼
[ Controller ]
       │
       ▼
[ Repository ] ──> Query domain DB tables via Prisma (No core includes)
       │
       ▼ Domain records returned (raw soft-link UUIDs: creatorId, assigneeId, etc.)
       │
[ Stitching Utility / Service ]
       │  1. Extract all non-null UUIDs into a Set<string>
       │  2. Batch query Core DB: prisma.user.findMany({ where: { id: { in: Array.from(set) } } })
       │  3. Build in-memory Map<string, UserSummary>
       │  4. Attach UserSummary objects to domain records
       ▼
[ Response to Client ]
```

### 4.2 Core Requirements for Stitching:
1. **Zero N+1 Queries**: Always collect all `userId` soft links across top-level records, nested arrays (subtasks, comments, activity logs), and parent items before executing a single batch core query.
2. **Graceful Handling of Nulls / Missing Core Entities**: If an `assigneeId` is `null` or points to a soft-deleted user, stitch the property as `null` or a default fallback object.
3. **Decoupled Repositories**: Repositories should strictly return pure domain entities without attempting invalid Prisma joins. Stitching logic belongs in the service layer or a dedicated stitching utility.

---

## 5. Proposed Stitching Utility Design

We propose creating a dedicated, centralized Stitching Service utility located at:
`src/modules/core/services/stitching.service.ts` (or `@/core/utils/stitching.ts`).

### 5.1 Proposed Interface & Helper Code

```typescript
import prisma from "@/lib/prisma";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

export interface UserMinimal {
  id: string;
  name: string;
}

export const stitchingService = {
  /**
   * Fetches a Map of userId -> UserSummary in a single batch database query.
   */
  async getUserMap(
    userIds: (string | null | undefined)[],
  ): Promise<Map<string, UserSummary>> {
    const validIds = Array.from(
      new Set(userIds.filter((id): id is string => Boolean(id))),
    );

    if (validIds.length === 0) {
      return new Map();
    }

    const users = await prisma.user.findMany({
      where: { id: { in: validIds } },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    });

    const userMap = new Map<string, UserSummary>();
    for (const u of users) {
      userMap.set(u.id, u);
    }
    return userMap;
  },

  /**
   * Stitches user details onto an array of PM Tasks (including nested subtasks, comments, activity logs).
   */
  async stitchTasks<T extends Record<string, any>>(tasks: T[]): Promise<T[]> {
    if (!tasks || tasks.length === 0) return [];

    const userIds = new Set<string>();

    for (const task of tasks) {
      if (task.assigneeId) userIds.add(task.assigneeId);
      if (task.reporterId) userIds.add(task.reporterId);
      if (task.creatorId) userIds.add(task.creatorId);

      if (Array.isArray(task.comments)) {
        for (const c of task.comments) {
          if (c.userId) userIds.add(c.userId);
        }
      }
      if (Array.isArray(task.activityLogs)) {
        for (const a of task.activityLogs) {
          if (a.userId) userIds.add(a.userId);
        }
      }
      if (Array.isArray(task.subtasks)) {
        for (const st of task.subtasks) {
          if (st.assigneeId) userIds.add(st.assigneeId);
          if (st.reporterId) userIds.add(st.reporterId);
          if (st.creatorId) userIds.add(st.creatorId);
        }
      }
    }

    const userMap = await this.getUserMap(Array.from(userIds));

    return tasks.map((task) => ({
      ...task,
      assignee: task.assigneeId ? userMap.get(task.assigneeId) || null : null,
      reporter: task.reporterId ? userMap.get(task.reporterId) || null : null,
      creator: task.creatorId ? userMap.get(task.creatorId) || null : null,
      comments: Array.isArray(task.comments)
        ? task.comments.map((c: any) => ({
            ...c,
            user: c.userId ? userMap.get(c.userId) || null : null,
          }))
        : task.comments,
      activityLogs: Array.isArray(task.activityLogs)
        ? task.activityLogs.map((a: any) => ({
            ...a,
            user: a.userId ? userMap.get(a.userId) || null : null,
          }))
        : task.activityLogs,
      subtasks: Array.isArray(task.subtasks)
        ? task.subtasks.map((st: any) => ({
            ...st,
            assignee: st.assigneeId ? userMap.get(st.assigneeId) || null : null,
            reporter: st.reporterId ? userMap.get(st.reporterId) || null : null,
            creator: st.creatorId ? userMap.get(st.creatorId) || null : null,
          }))
        : task.subtasks,
    }));
  },

  /**
   * Stitches user details onto a single PM Task.
   */
  async stitchTask<T extends Record<string, any>>(task: T | null): Promise<T | null> {
    if (!task) return null;
    const [stitched] = await this.stitchTasks([task]);
    return stitched;
  },

  /**
   * Stitches user details onto Project Member records.
   */
  async stitchProjectMembers<T extends { userId: string }>(
    members: T[],
  ): Promise<(T & { user: UserSummary | null })[]> {
    if (!members || members.length === 0) return [];
    const userIds = members.map((m) => m.userId);
    const userMap = await this.getUserMap(userIds);

    return members.map((m) => ({
      ...m,
      user: userMap.get(m.userId) || null,
    }));
  },

  /**
   * Stitches user details onto ProjectDoc records (creator, updater, comments, permissions, versions, activities).
   */
  async stitchProjectDoc<T extends Record<string, any>>(doc: T | null): Promise<T | null> {
    if (!doc) return null;

    const userIds = new Set<string>();
    if (doc.createdBy) userIds.add(doc.createdBy);
    if (doc.updatedBy) userIds.add(doc.updatedBy);

    if (Array.isArray(doc.permissions)) {
      for (const p of doc.permissions) if (p.userId) userIds.add(p.userId);
    }
    if (Array.isArray(doc.comments)) {
      for (const c of doc.comments) if (c.userId) userIds.add(c.userId);
    }
    if (Array.isArray(doc.versions)) {
      for (const v of doc.versions) if (v.createdBy) userIds.add(v.createdBy);
    }
    if (Array.isArray(doc.activities)) {
      for (const a of doc.activities) if (a.userId) userIds.add(a.userId);
    }

    const userMap = await this.getUserMap(Array.from(userIds));

    return {
      ...doc,
      creator: doc.createdBy ? userMap.get(doc.createdBy) || null : null,
      updater: doc.updatedBy ? userMap.get(doc.updatedBy) || null : null,
      permissions: Array.isArray(doc.permissions)
        ? doc.permissions.map((p: any) => ({
            ...p,
            user: p.userId ? userMap.get(p.userId) || null : null,
          }))
        : doc.permissions,
      comments: Array.isArray(doc.comments)
        ? doc.comments.map((c: any) => ({
            ...c,
            user: c.userId ? userMap.get(c.userId) || null : null,
          }))
        : doc.comments,
      versions: Array.isArray(doc.versions)
        ? doc.versions.map((v: any) => ({
            ...v,
            creator: v.createdBy ? userMap.get(v.createdBy) || null : null,
          }))
        : doc.versions,
      activities: Array.isArray(doc.activities)
        ? doc.activities.map((a: any) => ({
            ...a,
            user: a.userId ? userMap.get(a.userId) || null : null,
          }))
        : doc.activities,
    };
  },

  /**
   * Stitches user details onto an array of ProjectDoc records.
   */
  async stitchProjectDocs<T extends Record<string, any>>(docs: T[]): Promise<T[]> {
    if (!docs || docs.length === 0) return [];
    return Promise.all(docs.map((d) => this.stitchProjectDoc(d))) as Promise<T[]>;
  },

  /**
   * Stitches user details onto WorkLog records.
   */
  async stitchWorkLogs<T extends { userId: string }>(
    workLogs: T[],
  ): Promise<(T & { user: UserSummary | null })[]> {
    if (!workLogs || workLogs.length === 0) return [];
    const userIds = workLogs.map((wl) => wl.userId);
    const userMap = await this.getUserMap(userIds);

    return workLogs.map((wl) => ({
      ...wl,
      user: userMap.get(wl.userId) || null,
    }));
  },

  /**
   * Stitches owner details onto Portfolio & nested PMProject records.
   */
  async stitchPortfolios<T extends Record<string, any>>(portfolios: T[]): Promise<T[]> {
    if (!portfolios || portfolios.length === 0) return [];

    const userIds = new Set<string>();
    for (const p of portfolios) {
      if (p.ownerId) userIds.add(p.ownerId);
      if (Array.isArray(p.projects)) {
        for (const item of p.projects) {
          if (item.project?.ownerId) userIds.add(item.project.ownerId);
        }
      }
    }

    const userMap = await this.getUserMap(Array.from(userIds));

    return portfolios.map((p) => ({
      ...p,
      owner: p.ownerId ? userMap.get(p.ownerId) || null : null,
      projects: Array.isArray(p.projects)
        ? p.projects.map((item: any) => ({
            ...item,
            project: item.project
              ? {
                  ...item.project,
                  owner: item.project.ownerId
                    ? userMap.get(item.project.ownerId) || null
                    : null,
                }
              : item.project,
          }))
        : p.projects,
    }));
  },
};
```

---

## 6. Implementation Strategy for Implementer

When refactoring the codebase, the implementer agent should follow this step-by-step plan:

1. **Create `stitching.service.ts`**:
   Place the utility in `src/modules/core/services/stitching.service.ts` and export `stitchingService`.

2. **Clean Repositories**:
   Strip all `include: { user: ... }`, `include: { assignee: ... }`, `include: { creator: ... }`, `include: { owner: ... }`, `include: { updater: ... }` from repository files (`task.repository.ts`, `project.repository.ts`, `doc.repository.ts`, `epic.repository.ts`, `sprint.repository.ts`, `task-extras.repository.ts`).

3. **Update Domain Services**:
   In services (`task.service.ts`, `project.service.ts`, `doc.service.ts`, `worklog.service.ts`, `portfolio.service.ts`, `kpi.controller.ts`), wrap repository output with calls to `stitchingService.stitchTasks()`, `stitchingService.stitchProjectMembers()`, `stitchingService.stitchProjectDoc()`, `stitchingService.stitchWorkLogs()`, or `stitchingService.stitchPortfolios()`.

4. **Clean Duplicate Properties & Purged Models**:
   - Fix duplicate `organizationId` keys in route and seed files.
   - Replace any remaining `prisma.workspace` / `prisma.workspaceMember` queries with `Organization` / `Member` / `UserOrganization` models.

5. **Verification**:
   Execute `npx tsc --noEmit` to verify 0 compilation errors across all 49 files.

