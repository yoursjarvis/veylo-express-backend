# Milestone 1 (M1) Analysis & Worker Fix Plan

**Agent**: `m1_explorer_3`  
**Target Focus**: Category 1 (TS1117, TS2300/TS2687/TS2717, TS2451) and Category 2B (Prisma Model Access Discrepancies: TS2551, TS2724, TS2339)  
**Date**: 2026-07-26  

---

## Executive Summary

Milestone 1 focuses on resolving syntactic duplicate errors and Prisma model access discrepancies across the `veylo-express-backend` codebase resulting from bulk refactoring from `workspaceId` to `organizationId` and Prisma schema modularization (`PMProject`, `PMTask`).

The audit identified:
1. **Category 1A (TS1117)**: 67 duplicate object key errors across 26 files.
2. **Category 1B (TS2300 / TS2687 / TS2717)**: 50 duplicate identifier/property errors in interfaces and type aliases across 8 files.
3. **Category 1C (TS2451)**: 18 block-scoped variable redeclaration errors across 3 files.
4. **Category 2B (TS2551 / TS2724 / TS2339 Model Access)**: 12 model name / type access discrepancies across 4 files (`prismaClient.project` -> `prismaClient.pMProject`, `prismaClient.task` -> `prismaClient.pMTask`, `tx.project` -> `tx.pMProject`, `Prisma.Task*Input` -> `Prisma.PMTask*Input`).

Below are the exact file paths, line numbers, current problematic code, and concrete line-by-line fix instructions for the Worker implementation.

---

## Line-by-Line Fix Instructions

### 1. Category 1A: Duplicate Object Literal Keys (`TS1117`)

#### File 1: `src/core/middleware/project-access.middleware.ts`
- **Line 74**: In `verifyWorkspaceAdmin`:
  - **Before**:
    ```typescript
    const isAllowed = await rbacService.authorize(userId, requiredPermission, {
      organizationId: activeOrgId,
      organizationId,
    });
    ```
  - **After**:
    ```typescript
    const isAllowed = await rbacService.authorize(userId, requiredPermission, {
      organizationId: activeOrgId,
    });
    ```
- **Line 104**: In `verifyProjectAccess`:
  - **Before**:
    ```typescript
    const isAllowed = await rbacService.authorize(userId, requiredPermission, {
      organizationId: activeOrgId,
      organizationId: project.organizationId,
      projectId,
    });
    ```
  - **After**:
    ```typescript
    const isAllowed = await rbacService.authorize(userId, requiredPermission, {
      organizationId: activeOrgId,
      projectId,
    });
    ```
- **Line 135**: In `verifyProjectAdmin`:
  - **Before**:
    ```typescript
    const isAllowed = await rbacService.authorize(userId, requiredPermission, {
      organizationId: activeOrgId,
      organizationId: project.organizationId,
      projectId,
    });
    ```
  - **After**:
    ```typescript
    const isAllowed = await rbacService.authorize(userId, requiredPermission, {
      organizationId: activeOrgId,
      projectId,
    });
    ```

#### File 2: `src/core/middleware/rbac.middleware.ts`
- **Line 43**: In `requirePermission`:
  - **Before**:
    ```typescript
    const context = {
      organizationId: (userContext.organizationId || activeOrganizationId) as
        string | undefined,
      organizationId: userContext.organizationId as string | undefined,
      projectId: userContext.projectId as string | undefined,
      taskId: userContext.taskId as string | undefined,
    };
    ```
  - **After**:
    ```typescript
    const context = {
      organizationId: (userContext.organizationId || activeOrganizationId) as
        string | undefined,
      projectId: userContext.projectId as string | undefined,
      taskId: userContext.taskId as string | undefined,
    };
    ```
- **Line 107**: In `rbacResolver`:
  - **Before**:
    ```typescript
    const context = {
      organizationId: activeOrganizationId,
      projectId: projectIdMatch ? projectIdMatch[1] : undefined,
      taskId: taskIdMatch ? taskIdMatch[1] : undefined,
      organizationId: organizationIdMatch ? organizationIdMatch[1] : undefined,
    };
    ```
  - **After**:
    ```typescript
    const context = {
      organizationId: activeOrganizationId || (organizationIdMatch ? organizationIdMatch[1] : undefined),
      projectId: projectIdMatch ? projectIdMatch[1] : undefined,
      taskId: taskIdMatch ? taskIdMatch[1] : undefined,
    };
    ```

#### File 3: `src/core/validators/checklist-template.validator.ts`
- **Line 9-10**:
  - **Before**:
    ```typescript
    organizationId: z.string().uuid("Invalid workspace ID"),
    organizationId: z.string().uuid("Invalid organization ID"),
    ```
  - **After**:
    ```typescript
    organizationId: z.string().uuid("Invalid organization ID"),
    ```

#### File 4: `src/lib/prisma-extensions/audit-log.extension.ts`
- **Line 95-96**:
  - **Before**:
    ```typescript
    organizationId: organizationId || null,
    organizationId,
    ```
  - **After**:
    ```typescript
    organizationId: organizationId || null,
    ```
- **Line 164**:
  - **Before**: `select: { organizationId: true, organizationId: true },`
  - **After**: `select: { organizationId: true },`
- **Line 206**:
  - **Before**: `select: { organizationId: true, organizationId: true },`
  - **After**: `select: { organizationId: true },`
- **Line 234**:
  - **Before**: `select: { organizationId: true, organizationId: true },`
  - **After**: `select: { organizationId: true },`
- **Line 271**:
  - **Before**: `return { organizationId: organizationId ?? undefined, organizationId };`
  - **After**: `return { organizationId: organizationId ?? undefined };`

#### File 5: `src/modules/admin/controllers/rbac.controller.ts`
- **Line 24**: `return { organizationId: scopeId, organizationId: ws?.organizationId || "" };` -> `return { organizationId: scopeId };`
- **Line 28**: `select: { organizationId: true, organizationId: true },` -> `select: { organizationId: true },`
- **Line 39**: `return { organizationId: firstWorkspace?.id || "", organizationId: scopeId };` -> `return { organizationId: scopeId };`
- **Line 145**: `organizationId, organizationId,` -> `organizationId,`
- **Line 203**: `organizationId, organizationId: validatedData.organizationId,` -> `organizationId: validatedData.organizationId,`
- **Line 265**: `organizationId, organizationId,` -> `organizationId,`
- **Line 324**: `organizationId, organizationId,` -> `organizationId,`
- **Line 391**: `organizationId, organizationId,` -> `organizationId,`
- **Line 461**: `organizationId, organizationId,` -> `organizationId,`

#### File 6: `src/modules/admin/services/audit-log.service.ts`
- **Line 60-61**: `organizationId: data.organizationId ?? null, organizationId: data.organizationId,` -> `organizationId: data.organizationId ?? null,`
- **Line 208-209**: `organizationId, organizationId,` -> `organizationId,`
- **Line 236-237**: `organizationId: data.organizationId ?? null, organizationId: data.organizationId,` -> `organizationId: data.organizationId ?? null,`
- **Line 264**: `{ organizationId, organizationId },` -> `{ organizationId },`

#### File 7: `src/modules/admin/services/rbac.service.ts`
- **Line 417**: `select: { organizationId: true, organizationId: true },` -> `select: { organizationId: true },`

#### File 8: `src/modules/core/services/media.service.ts`
- **Line 84-85**: `{ organizationId: activeOrgId, organizationId }` -> `{ organizationId: activeOrgId }`
- **Line 130-131**: `{ organizationId: activeOrgId, organizationId: project.organizationId, projectId }` -> `{ organizationId: activeOrgId, projectId }`

#### File 9: `src/modules/pm/controllers/checklist-template.controller.ts`
- **Line 36-37**: `{ organizationId: workspace.organizationId, organizationId }` -> `{ organizationId: workspace.organizationId }`

#### File 10: `src/modules/pm/controllers/kpi.controller.ts`
- **Line 301-302**: `{ organizationId, organizationId: workspace.organizationId }` -> `{ organizationId }`

#### File 11: `src/modules/pm/controllers/objective.controller.ts`
- **Lines 43-44**: `{ organizationId: workspace.organizationId, organizationId }` -> `{ organizationId: workspace.organizationId }`
- **Lines 61-62**: `{ organizationId: workspace.organizationId, organizationId }` -> `{ organizationId: workspace.organizationId }`
- **Line 98**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 142**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 185**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 228**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 271**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`

#### File 12: `src/modules/pm/controllers/portfolio.controller.ts`
- **Lines 21-22**: `{ organizationId: activeOrgId, organizationId }` -> `{ organizationId: activeOrgId }`
- **Lines 56-57**: `{ organizationId: activeOrgId, organizationId: portfolio.organizationId }` -> `{ organizationId: activeOrgId }`
- **Lines 74-75**: `{ organizationId: activeOrgId, organizationId }` -> `{ organizationId: activeOrgId }`
- **Lines 109-110**: `{ organizationId: activeOrgId, organizationId: portfolio.organizationId }` -> `{ organizationId: activeOrgId }`
- **Lines 142-143**: `{ organizationId: activeOrgId, organizationId: portfolio.organizationId }` -> `{ organizationId: activeOrgId }`
- **Lines 170-171**: `{ organizationId: activeOrgId, organizationId: portfolio.organizationId }` -> `{ organizationId: activeOrgId }`
- **Lines 201-202**: `{ organizationId: activeOrgId, organizationId: portfolio.organizationId }` -> `{ organizationId: activeOrgId }`

#### File 13: `src/modules/pm/controllers/project.controller.ts`
- **Lines 45-46**: `organizationId, organizationId: activeOrgId,` -> `organizationId: activeOrgId,`
- **Line 193**: `organizationId: ctx.project.organizationId,` -> delete line
- **Line 360**: `organizationId: project.organizationId,` -> delete line

#### File 14: `src/modules/pm/services/portfolio.service.ts`
- **Line 220**: `organizationId,` -> delete duplicate line

#### File 15: `src/modules/pm/services/project.service.ts`
- **Line 162**: `organizationId,` -> delete duplicate line

#### File 16: `src/modules/pm/services/task-extras.service.ts`
- **Line 238**: `organizationId: project?.organizationId,` -> delete duplicate line

#### File 17: `src/modules/pm/services/task.service.ts`
- **Line 205**: `organizationId,` -> delete duplicate line

#### Files 18-24: `src/routes/v1/*.routes.ts`
In `extractContext` helper across:
- `src/routes/v1/doc.routes.ts` (Line 17)
- `src/routes/v1/objective.routes.ts` (Line 17)
- `src/routes/v1/org.routes.ts` (Line 20)
- `src/routes/v1/portfolio.routes.ts` (Line 17)
- `src/routes/v1/project.routes.ts` (Line 19)
- `src/routes/v1/rbac.routes.ts` (Line 16)
- `src/routes/v1/task.routes.ts` (Line 28)
- **Fix**: Remove duplicate `organizationId: req.params.organizationId,` from the returned context object.

#### Files 25-26: `src/scripts/seed-templates.ts` & `seed-test-data.ts`
- `src/scripts/seed-templates.ts` Line 257: delete `organizationId: ws.organizationId,`
- `src/scripts/seed-test-data.ts` Lines 282, 289, 321: delete duplicate `organizationId: orgId,` / `organizationId: workspace.id,` lines.

---

### 2. Category 1B: Duplicate Interface / Type Property Declarations (`TS2300`, `TS2687`, `TS2717`)

#### File 1: `src/core/middleware/project-access.middleware.ts`
- **Line 23-24**:
  - **Before**:
    ```typescript
    organizationId: string | null;
    organizationId: string;
    ```
  - **After**:
    ```typescript
    organizationId: string;
    ```

#### File 2: `src/core/middleware/rbac.middleware.ts`
- **Lines 9-10 & 15-16**:
  - **Before**:
    ```typescript
    organizationId?: string | unknown;
    organizationId?: string | unknown;
    ```
  - **After**:
    ```typescript
    organizationId?: string | unknown;
    ```

#### File 3: `src/core/queues/audit-log.queue.ts`
- **Lines 11-12**:
  - **Before**:
    ```typescript
    organizationId?: string;
    organizationId: string;
    ```
  - **After**:
    ```typescript
    organizationId?: string;
    ```

#### File 4: `src/lib/prisma-extensions/audit-log.extension.ts`
- **Line 143**:
  - **Before**: `Promise<{ organizationId?: string; organizationId: string } | null>`
  - **After**: `Promise<{ organizationId?: string } | null>`

#### File 5: `src/modules/admin/controllers/rbac.controller.ts`
- **Line 18**:
  - **Before**: `Promise<{ organizationId: string; organizationId: string }>`
  - **After**: `Promise<{ organizationId: string }>`

#### File 6: `src/modules/admin/services/audit-log.service.ts`
- **Lines 20-21**: Delete line 21 `organizationId: string;` in `AuditLogWritePayload` interface. Keep line 20 `organizationId?: string | null;`.
- **Lines 38-39**: Delete line 39 `organizationId: string;` in `log` method signature. Keep line 38 `organizationId?: string | null;`.
- **Line 86**: Change `context: string | { organizationId?: string; organizationId?: string }` to `context: string | { organizationId?: string }`.
- **Line 151**: Change `context: string | { organizationId?: string; organizationId?: string }` to `context: string | { organizationId?: string }`.
- **Lines 199-200**: Change signature `organizationId: string | undefined, organizationId: string` to `organizationId?: string`.
- **Lines 255-256**: Change `jobData: { organizationId?: string; organizationId: string; ... }` to `jobData: { organizationId?: string; ... }`.

#### File 7: `src/modules/admin/services/rbac.service.ts`
- **Lines 277-278**: In `authorize` context type: delete line 278 `organizationId?: string | null;`.
- **Lines 333-334**: In `getPermissionsForContext` context type: delete line 334 `organizationId?: string;`.
- **Lines 390-391**: In `resolveContextAndCreator` context type: delete line 391 `organizationId?: string | null;`.

#### File 8: `src/modules/pm/services/project.service.ts`
- **Line 136**: Change `const organizationId = workspace?.organizationId ?? activeOrgId;` to `const targetOrgId = workspace?.organizationId ?? activeOrgId;` (or update usage since parameter 1 is `organizationId`).

---

### 3. Category 1C: Block-Scoped Variable Redeclarations (`TS2451`)

#### File 1: `src/lib/prisma-extensions/audit-log.extension.ts`
- **Line 71**:
  - **Before**: `const { organizationId, organizationId } = resolvedContext;`
  - **After**: `const { organizationId } = resolvedContext;`
- **Line 148 & 152**:
  - **Before**:
    ```typescript
    let organizationId =
      (resObj?.organizationId as string) ||
      (argsData?.organizationId as string) ||
      fallbackOrgId;
    let organizationId: string | null =
      (resObj?.organizationId as string | null) || (argsData?.organizationId as string | null) || null;
    ```
  - **After**:
    ```typescript
    let organizationId: string | null =
      (resObj?.organizationId as string) ||
      (argsData?.organizationId as string) ||
      fallbackOrgId ||
      null;
    ```

#### File 2: `src/modules/admin/controllers/rbac.controller.ts`
- **Line 60**: `const { organizationId, organizationId, projectId, taskId } = req.query;` -> `const { organizationId, projectId, taskId } = req.query;`
- **Line 137**: `const { organizationId, organizationId } = await resolveScopeContext(...);` -> `const { organizationId } = await resolveScopeContext(...);`
- **Line 257**: `const { organizationId, organizationId } = await resolveScopeContext(...);` -> `const { organizationId } = await resolveScopeContext(...);`
- **Line 316**: `const { organizationId, organizationId } = await resolveScopeContext(...);` -> `const { organizationId } = await resolveScopeContext(...);`
- **Line 372**: `const { organizationId, organizationId } = await resolveScopeContext(...);` -> `const { organizationId } = await resolveScopeContext(...);`
- **Line 442**: `const { organizationId, organizationId } = await resolveScopeContext(...);` -> `const { organizationId } = await resolveScopeContext(...);`

#### File 3: `src/modules/admin/services/audit-log.service.ts`
- **Line 260**: `const { organizationId, organizationId, userId, filters } = jobData;` -> `const { organizationId, userId, filters } = jobData;`

---

### 4. Category 2B: Prisma Model Access Discrepancies (`TS2551`, `TS2724`, `TS2339`)

#### File 1: `src/lib/prisma-extensions/audit-log.extension.ts`
- **Line 162**:
  - **Before**: `const project = await prismaClient.project.findUnique({`
  - **After**: `const project = await prismaClient.pMProject.findUnique({`
- **Line 178**:
  - **Before**: `const task = await prismaClient.task.findUnique({`
  - **After**: `const task = await prismaClient.pMTask.findUnique({`
- **Line 184**:
  - **Before**: `const project = await prismaClient.project.findUnique({`
  - **After**: `const project = await prismaClient.pMProject.findUnique({`
- **Line 204**:
  - **Before**: `const project = await prismaClient.project.findUnique({`
  - **After**: `const project = await prismaClient.pMProject.findUnique({`
- **Line 232**:
  - **Before**: `const project = await prismaClient.project.findUnique({`
  - **After**: `const project = await prismaClient.pMProject.findUnique({`

#### File 2: `src/modules/admin/repositories/rbac.repository.ts`
- **Line 727**:
  - **Before**: `const project = await tx.project.findUnique({`
  - **After**: `const project = await tx.pMProject.findUnique({`

#### File 3: `src/modules/pm/repositories/task.repository.ts`
- **Line 125**: `createTask(data: Prisma.TaskUncheckedCreateInput)` -> `createTask(data: Prisma.PMTaskUncheckedCreateInput)`
- **Line 147**: `getTasks(whereClause: Prisma.TaskWhereInput)` -> `getTasks(whereClause: Prisma.PMTaskWhereInput)`
- **Line 222**: `updateTask(taskId: string, updateData: Prisma.TaskUncheckedUpdateInput)` -> `updateTask(taskId: string, updateData: Prisma.PMTaskUncheckedUpdateInput)`

#### File 4: `src/modules/pm/services/task.service.ts`
- **Line 271**: `AND?: Prisma.TaskWhereInput[];` -> `AND?: Prisma.PMTaskWhereInput[];`
- **Line 347**: `const andConditions: Prisma.TaskWhereInput[] = [];` -> `const andConditions: Prisma.PMTaskWhereInput[];`

---

## Verification Method

1. After the implementer worker applies these fixes, execute the TypeScript compilation check:
   ```bash
   npx tsc --noEmit
   ```
2. Verify that all 135 Category 1 errors (TS1117, TS2300, TS2451) and all Category 2B errors (TS2551, TS2724, TS2339 model/type access) disappear completely from the compiler output.
