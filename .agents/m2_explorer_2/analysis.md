# Milestone 2 (M2) — Comprehensive Workspace & WorkspaceMember Purge Analysis Report

## Executive Summary

Following the migration of the Prisma database schema to a Modular Monolith architecture with Soft Links, the `Workspace` and `WorkspaceMember` abstractions have been completely removed from `prisma/schema.prisma` (and dropped via Prisma migration `20260726081408_modular_architecture_improvements`).

This read-only investigation cataloged **38 source/script files** and **35 test files** across `veylo-express-backend` that still reference `Workspace` or `WorkspaceMember`. These references cause TypeScript compilation errors (`npx tsc --noEmit`) and runtime failures.

This report provides **concrete, line-by-line purge and refactoring instructions** for `m2_worker_1` to safely strip all Workspace and WorkspaceMember logic while maintaining security, route structure, and system functionality.

---

## 1. Categorized Inventory of Workspace & WorkspaceMember References

### 1.1 Security & Access Middlewares
- **`src/core/middleware/project-access.middleware.ts`** (Lines 30-33, 63-82):
  - `WorkspaceAdminContext` interface & `verifyWorkspaceAdmin()` helper function default `requiredPermission = "workspace:update"`.
  - Fix: Update `verifyWorkspaceAdmin` to delegate or rename to `verifyOrgAdmin` with default permission `"organization:update"` and remove workspace-specific context interfaces.
- **`src/core/middleware/rbac.middleware.ts`** (Lines 85, 101, 144-148):
  - `organizationIdMatch` regex matching `/workspaces/([^/]+)`.
  - Resource mapping for `workspaces` -> `"workspace"` and actions `invite-members`, `remove-members`.
  - Fix: Purge `/workspaces/` route regex and `"workspace"` resource mapping.

### 1.2 Routing & Router Index
- **`src/routes/v1/index.ts`** (Lines 17, 28):
  - Imports non-existent `workspaceRoutes` from `@/routes/v1/workspace.routes` and mounts `apiV1Routes.use("/workspaces", workspaceRoutes)`.
  - Fix: Delete line 17 and line 28.
- **`src/routes/v1/project.routes.ts`** (Lines 6, 23, 28, 39-42):
  - Imports non-existent `workspaceController` from `@/modules/admin/controllers/workspace.controller`.
  - Parametrized routes `/workspaces/:organizationId/projects` and legacy `/organizations/:organizationId/workspaces`.
  - Fix: Delete line 6 import, replace `/workspaces/:organizationId/projects` with `/organizations/:organizationId/projects`, and remove `/organizations/:organizationId/workspaces` route.
- **`src/routes/v1/objective.routes.ts`** (Line 20):
  - Route `/workspaces/:organizationId/objectives`.
  - Fix: Update route path to `/organizations/:organizationId/objectives`.
- **`src/routes/v1/portfolio.routes.ts`** (Lines 20, 27):
  - Routes `/workspaces/:organizationId/portfolios`.
  - Fix: Update route paths to `/organizations/:organizationId/portfolios`.
- **`src/routes/v1/media.routes.ts`** (Lines 24-28):
  - Route `/workspace/:id/icon` bound to `mediaController.uploadWorkspaceIcon`.
  - Fix: Replace `/workspace/:id/icon` with `/organization/:id/icon` or remove endpoint.

### 1.3 Controllers
- **`src/modules/pm/controllers/kpi.controller.ts`** (Lines 49-55, 84-88, 136, 237-242, 294-302, 327, 357, 364):
  - Queries `prisma.workspace.findUnique`, `prisma.workspaceMember.findMany`, `prisma.workspaceMember.findFirst`, checks `workspace.kpiEnabled`.
  - Fix: Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique` (checking existence) and `prisma.workspaceMember.findMany/findFirst` with `prisma.member.findMany/findFirst`.
- **`src/modules/pm/controllers/checklist-template.controller.ts`** (Lines 23-28):
  - Queries `prisma.workspace.findUnique` to resolve `organizationId`.
  - Fix: Replace with `prisma.organization.findUnique` and throw `"Organization not found"`.
- **`src/modules/pm/controllers/objective.controller.ts`** (Lines 30-36):
  - Queries `prisma.workspace.findUnique`.
  - Fix: Replace with `prisma.organization.findUnique` and throw `"Organization not found"`.
- **`src/modules/pm/controllers/project.controller.ts`** (Lines 7, 26, 79):
  - Imports and calls `verifyWorkspaceAdmin`.
  - Fix: Update calls to `verifyWorkspaceAdmin` / `verifyOrgAdmin`.
- **`src/modules/admin/controllers/rbac.controller.ts`** (Lines 19-24, 344, 412):
  - Handlers checking `scopeType === "WORKSPACE"` and querying `prisma.workspace.findUnique`.
  - Fix: Remove `scopeType === "WORKSPACE"` check from `resolveScopeContext` and controller actions.
- **`src/modules/admin/controllers/audit-log.controller.ts`** (Line 16):
  - JSDoc comment referencing workspace audit logs.
  - Fix: Update docstring to reference organization audit logs.
- **`src/modules/core/controllers/media.controller.ts`** (Lines 55, 75, 82):
  - `uploadWorkspaceIcon` handler.
  - Fix: Refactor `uploadWorkspaceIcon` to `uploadOrgLogo` or purge.
- **`src/modules/core/controllers/search.controller.ts`** (Line 27):
  - Returns `workspaces: []` in default response structure.
  - Fix: Purge `workspaces: []` from empty search response.

### 1.4 Services & Repositories
- **`src/modules/admin/services/rbac.service.ts`** (Lines 188, 200, 394, 422-430, 448, 462):
  - Scope types include `"WORKSPACE"`; `resolveContextAndCreator` queries `prisma.workspace`.
  - Fix: Remove `"WORKSPACE"` from scope unions, remove `resolvedWorkspaceId` lookup from `resolveContextAndCreator`.
- **`src/modules/admin/repositories/rbac.repository.ts`** (Lines 9-16, 127-134, 242-334):
  - Defines `"workspace:*"` permissions and `workspace_admin` role in `DEFAULT_ROLES`.
  - Fix: Purge `"workspace:*"` permissions and `workspace_admin` role block from `DEFAULT_ROLES`.
- **`src/modules/admin/repositories/org.repository.ts`** (Lines 43-105):
  - `createOrganizationWithOwnerAndWorkspace` executes `tx.workspace.create(...)`.
  - Fix: Rename to `createOrganizationWithOwner`, purge `workspaceName` parameter and `tx.workspace.create` block.
- **`src/modules/admin/services/org.service.ts`** (Lines 11, 41):
  - Passes `workspaceName` to `orgRepository`.
  - Fix: Remove `workspaceName` from parameters and calls.
- **`src/modules/admin/services/audit-log.service.ts`** (Lines 326, 343):
  - Text label `workspace-${organizationId}` and conditional `organizationId ? "workspace" : "organization"`.
  - Fix: Update text labels to `"org-"` and `"organization"`.
- **`src/modules/core/services/search.service.ts`** (Lines 6, 12-23, 28, 31, 45, 50, 60):
  - Raw SQL queries `workspaces` table, `workspace_members` table, and `JOIN workspaces w ON w.id = p.workspace_id`.
  - Fix: Purge `workspaces` SQL query, remove `JOIN workspaces` from project/task search queries, and return `{ projects, tasks }`.
- **`src/modules/core/services/media.service.ts`** (Lines 71-109):
  - `uploadWorkspaceIcon` authorizing `"workspace:update"`.
  - Fix: Refactor to update `Organization.logo` or purge.
- **`src/modules/core/repositories/media.repository.ts`** (Lines 20-31, 40-45):
  - `findWorkspaceMember` querying `prisma.workspaceMember` and `updateWorkspaceIcon` querying `prisma.workspace.update`.
  - Fix: Purge `findWorkspaceMember` and update `updateWorkspaceIcon` to `prisma.organization.update`.
- **`src/modules/pm/repositories/project.repository.ts`** (Lines 16-20, 384-391):
  - `findWorkspaceById` querying `prisma.workspace` and `findWorkspaceMembers` querying `prisma.workspaceMember`.
  - Fix: Purge `findWorkspaceById` and update `findWorkspaceMembers` to query `prisma.member`.
- **`src/modules/pm/repositories/task.repository.ts`** (Lines 297-305):
  - `findWorkspaceMember` querying `prisma.workspaceMember`.
  - Fix: Purge `findWorkspaceMember` method.
- **`src/modules/pm/repositories/objective.repository.ts`** (Line 4):
  - `findObjectivesByWorkspace`.
  - Fix: Rename method to `findObjectivesByOrg`.
- **`src/modules/pm/repositories/task-extras.repository.ts`** (Lines 206-210):
  - `findWorkspaceMember` querying `prisma.workspaceMember`.
  - Fix: Purge `findWorkspaceMember`.
- **`src/modules/pm/services/project.service.ts`** (Lines 134-136, 341-348):
  - Calls `findWorkspaceById` and `findWorkspaceMembers`.
  - Fix: Replace `findWorkspaceById` with direct `organizationId`, replace `findWorkspaceMembers` check with `prisma.member` validation.
- **`src/modules/pm/services/objective.service.ts`** (Line 6):
  - Calls `objectiveRepository.findObjectivesByWorkspace`.
  - Fix: Update call to `objectiveRepository.findObjectivesByOrg`.
- **`src/modules/pm/services/task.service.ts`** (Lines 188-197, 259-263, 763-772):
  - References `project.workspace.kpiEnabled` and `taskRepository.findWorkspaceMember`.
  - Fix: Remove `workspace` inclusion from Prisma queries, remove `isWorkspaceAdmin` check.

### 1.5 Validators, Extensions & Email Templates
- **`src/lib/prisma-extensions/audit-log.extension.ts`** (Lines 17, 238-242):
  - `modelMapping` contains `Workspace` and `resolveContext` checks `model === "Workspace"`.
  - Fix: Purge `Workspace` from `modelMapping` and `resolveContext`.
- **`src/core/validators/rbac.validator.ts`** (Line 22):
  - Zod enum contains `"WORKSPACE"`.
  - Fix: Remove `"WORKSPACE"` from enum.
- **`src/core/validators/org.validator.ts`** (Line 14):
  - Zod schema contains `workspaceName: z.string().min(2).optional().default("Default")`.
  - Fix: Purge `workspaceName`.
- **`src/templates/emails/welcome.ts`** (Line 29):
  - Text `"Add your collaborators to your workspace"`.
  - Fix: Update copy to `"Add your collaborators to your organization"`.

### 1.6 Seed Scripts
- **`src/scripts/seed-test-data.ts`** (Lines 253-290):
  - Creates seed workspace (`prisma.workspace`) and workspace members (`prisma.workspaceMember`).
  - Fix: Remove lines 253-290 completely.
- **`src/scripts/seed-templates.ts`** (Lines 237-241):
  - Queries `prisma.workspace.findMany()` to attach checklist templates.
  - Fix: Change `prisma.workspace.findMany()` to `prisma.organization.findMany()`.

### 1.7 Test Suite (35 Files)
- **Dead files to DELETE**:
  1. `tests/unit/workspace.repository.test.ts`
  2. `tests/unit/workspace.service.test.ts`
  3. `tests/integration/workspace.routes.test.ts`
- **Helpers**:
  - `tests/helpers/db.ts`: Remove `workspace` and `workspaceMember` from `prismaMock`.
  - `tests/helpers/factories.ts`: Remove `createWorkspace` factory; remove `workspaceId` property from `createProject`.
- **Remaining 30 Test Files to Refactor**:
  - Update route string assertions (`/workspaces/` -> `/organizations/`).
  - Update Prisma mock objects (`prismaMock.workspace` / `prismaMock.workspaceMember` -> `prismaMock.organization` / `prismaMock.member`).
  - Remove workspace permissions from RBAC test assertions.

---

## 2. Line-by-Line Execution Instructions for `m2_worker_1`

### Step 1: Security & RBAC Middlewares & Repositories
1. In `src/core/middleware/project-access.middleware.ts`:
   - Replace `verifyWorkspaceAdmin` default `requiredPermission = "workspace:update"` with `"organization:update"`.
2. In `src/core/middleware/rbac.middleware.ts`:
   - Line 85: Remove `const organizationIdMatch = req.path.match(/\/workspaces\/([^/]+)/);`.
   - Line 144-148: Remove `else if (parts[0] === "workspaces") { ... }` block.
3. In `src/modules/admin/services/rbac.service.ts`:
   - Lines 188, 200: Remove `"WORKSPACE"` from `scopeType` union.
   - Lines 394, 422-430: Remove `resolvedWorkspaceId` variable and `prisma.workspace.findUnique` check from `resolveContextAndCreator`.
4. In `src/modules/admin/repositories/rbac.repository.ts`:
   - Remove `"workspace:*"` strings from `DEFAULT_ROLES` permission arrays.
   - Purge `workspace_admin` role entry from `DEFAULT_ROLES` array.

### Step 2: Routers & API Endpoints
1. In `src/routes/v1/index.ts`:
   - Delete line 17 (`import { workspaceRoutes } ...`).
   - Delete line 28 (`apiV1Routes.use("/workspaces", workspaceRoutes);`).
2. In `src/routes/v1/project.routes.ts`:
   - Delete line 6 (`import { workspaceController } ...`).
   - Replace `/workspaces/:organizationId/projects` with `/organizations/:organizationId/projects`.
   - Delete lines 39-42 (`/organizations/:organizationId/workspaces` route).
3. In `src/routes/v1/objective.routes.ts`:
   - Replace `/workspaces/:organizationId/objectives` with `/organizations/:organizationId/objectives`.
4. In `src/routes/v1/portfolio.routes.ts`:
   - Replace `/workspaces/:organizationId/portfolios` with `/organizations/:organizationId/portfolios`.
5. In `src/routes/v1/media.routes.ts`:
   - Replace `/workspace/:id/icon` with `/organization/:id/icon` or purge handler.

### Step 3: Controllers & Services
1. In `src/modules/pm/controllers/kpi.controller.ts`:
   - Line 49: Change `prisma.workspace.findUnique` to `prisma.organization.findUnique`.
   - Line 84: Change `prisma.workspaceMember.findMany` to `prisma.member.findMany`.
   - Line 237: Change `prisma.workspaceMember.findFirst` to `prisma.member.findFirst`.
   - Line 294: Change `prisma.workspace.findUnique` to `prisma.organization.findUnique`.
2. In `src/modules/pm/controllers/checklist-template.controller.ts` & `objective.controller.ts`:
   - Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique`.
3. In `src/modules/admin/repositories/org.repository.ts` & `org.service.ts`:
   - Purge `workspaceName` parameter and `tx.workspace.create(...)` execution in `createOrganizationWithOwnerAndWorkspace`.
4. In `src/modules/core/services/search.service.ts`:
   - Remove `workspaces` raw SQL query and `JOIN workspaces w` clauses from `projects` and `tasks` raw SQL queries.
5. In `src/modules/pm/services/task.service.ts`:
   - Remove `workspace` select block from `prisma.pMProject.findUnique` in KPI point handling.
   - Remove `findWorkspaceMember` check from `getTasks`.

### Step 4: Validators, Extensions & Seed Scripts
1. In `src/lib/prisma-extensions/audit-log.extension.ts`:
   - Remove `Workspace` from `modelMapping` and `resolveContext`.
2. In `src/core/validators/rbac.validator.ts`:
   - Remove `"WORKSPACE"` from Zod enum.
3. In `src/core/validators/org.validator.ts`:
   - Remove `workspaceName` property from schema.
4. In `src/scripts/seed-test-data.ts`:
   - Remove lines 253-290 (Workspace and WorkspaceMember creation).
5. In `src/scripts/seed-templates.ts`:
   - Replace `prisma.workspace.findMany()` with `prisma.organization.findMany()`.

### Step 5: Test Suite Cleanup
1. Delete `tests/unit/workspace.repository.test.ts`, `tests/unit/workspace.service.test.ts`, and `tests/integration/workspace.routes.test.ts`.
2. In `tests/helpers/db.ts`: Remove `workspace` and `workspaceMember` properties from `prismaMock`.
3. In `tests/helpers/factories.ts`: Remove `createWorkspace` factory.
4. Update remaining 30 test files to replace workspace route paths (`/workspaces/` -> `/organizations/`) and mock calls.

---

## 3. Verification Plan

1. **Static Type Checking**:
   ```bash
   npx tsc --noEmit
   ```
   *Expected result*: 0 TypeScript compilation errors relating to `Workspace` or `WorkspaceMember`.

2. **Automated Test Suite**:
   ```bash
   npx vitest run
   ```
   *Expected result*: All unit and integration tests pass without missing model errors.
