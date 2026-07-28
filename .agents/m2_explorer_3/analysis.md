# Milestone 2 (M2) — Comprehensive Workspace & WorkspaceMember Purge Analysis

## Executive Summary

Following the schema migration to a Modular Monolith with "Soft Links", the `Workspace` and `WorkspaceMember` Prisma models were completely removed from `prisma/schema.prisma` (and tables dropped via migration `20260726081408_modular_architecture_improvements`).

This read-only investigation cataloged all remaining references across **middlewares, routes, controllers, services, repositories, validators, extensions, seed scripts, and test files**.

Left unpurged, these references trigger TypeScript compilation errors (`TS2339: Property 'workspace' does not exist on type 'PrismaClient'`, `TS2339: Property 'workspaceMember' does not exist on type 'PrismaClient'`) and runtime failures when executing raw SQL queries or Prisma lookups against non-existent workspace tables.

This document provides concrete, line-by-line refactoring and purge instructions for `m2_worker_1` to safely strip all Workspace/WorkspaceMember logic across the codebase.

---

## 1. Inventory of Files & References to Purge/Refactor

| Layer | File Path | Impact / Action Required |
| :--- | :--- | :--- |
| **Middleware** | `src/core/middleware/project-access.middleware.ts` | Rename/alias `WorkspaceAdminContext` to `OrgAdminContext`, update default permission from `"workspace:update"` to `"organization:update"`. |
| **Middleware** | `src/core/middleware/rbac.middleware.ts` | Change route regex `/workspaces/` to `/organizations/`, remove `"workspace"` resource mapping. |
| **Routes** | `src/routes/v1/index.ts` | Remove `workspaceRoutes` import and `/workspaces` route mounting. |
| **Routes** | `src/routes/v1/project.routes.ts` | Remove `workspaceController` import & `/organizations/:organizationId/workspaces` route; change `/workspaces/:organizationId/projects` to `/organizations/:organizationId/projects`. |
| **Routes** | `src/routes/v1/objective.routes.ts` | Change `/workspaces/:organizationId/objectives` to `/organizations/:organizationId/objectives`. |
| **Routes** | `src/routes/v1/portfolio.routes.ts` | Change `/workspaces/:organizationId/portfolios` to `/organizations/:organizationId/portfolios`. |
| **Routes** | `src/routes/v1/media.routes.ts` | Remove or update `/workspace/:id/icon` route. |
| **Controllers** | `src/modules/pm/controllers/kpi.controller.ts` | Replace `prisma.workspace` with `prisma.organization` and `prisma.workspaceMember` with `prisma.member`. |
| **Controllers** | `src/modules/pm/controllers/checklist-template.controller.ts` | Replace `prisma.workspace.findUnique` check with `prisma.organization.findUnique`. |
| **Controllers** | `src/modules/pm/controllers/objective.controller.ts` | Replace `prisma.workspace.findUnique` check with `prisma.organization.findUnique`. |
| **Controllers** | `src/modules/pm/controllers/project.controller.ts` | Update `verifyWorkspaceAdmin` usage/imports to target org admin permissions. |
| **Controllers** | `src/modules/admin/controllers/rbac.controller.ts` | Remove `scopeType === "WORKSPACE"` check in `resolveScopeContext`. |
| **Controllers** | `src/modules/core/controllers/media.controller.ts` | Update `uploadWorkspaceIcon` to target organization logo or update permissions. |
| **Controllers** | `src/modules/core/controllers/search.controller.ts` | Remove `workspaces: []` from empty result response. |
| **Services** | `src/modules/admin/services/rbac.service.ts` | Purge `"WORKSPACE"` from `scopeType` union; purge workspace resolution in `resolveContextAndCreator`. |
| **Services** | `src/modules/core/services/search.service.ts` | Purge raw SQL query for `workspaces` & `workspace_members`, remove workspace joins from projects & tasks SQL. |
| **Services** | `src/modules/core/services/media.service.ts` | Update `uploadWorkspaceIcon` to authorize `"organization:update"` and update org logo. |
| **Services** | `src/modules/pm/services/project.service.ts` | Purge `findWorkspaceById` call; update `findWorkspaceMembers` check to `findOrgMembers`. |
| **Services** | `src/modules/pm/services/objective.service.ts` | Update `findObjectivesByWorkspace` call to `findObjectivesByOrganization`. |
| **Services** | `src/modules/pm/services/task.service.ts` | Remove `project.workspace.kpiEnabled` references; remove `isWorkspaceAdmin` check. |
| **Services** | `src/modules/admin/services/org.service.ts` | Remove `workspaceName` argument in org setup transaction. |
| **Services** | `src/modules/admin/services/audit-log.service.ts` | Replace `workspace-${organizationId}` text string with `org-${organizationId}`. |
| **Repositories** | `src/modules/admin/repositories/rbac.repository.ts` | Purge all `"workspace:*"` permission strings from `DEFAULT_ROLES`. |
| **Repositories** | `src/modules/admin/repositories/org.repository.ts` | Purge `tx.workspace.create` in `createOrganizationWithOwnerAndWorkspace`. |
| **Repositories** | `src/modules/core/repositories/media.repository.ts` | Replace `findWorkspaceMember` with `findOrgMember`; replace `updateWorkspaceIcon` with `updateOrgLogo`. |
| **Repositories** | `src/modules/pm/repositories/project.repository.ts` | Replace `findWorkspaceById` & `findWorkspaceMembers` with org/member methods. |
| **Repositories** | `src/modules/pm/repositories/task.repository.ts` | Replace `findWorkspaceMember` with `findMember`. |
| **Repositories** | `src/modules/pm/repositories/objective.repository.ts` | Rename `findObjectivesByWorkspace` query parameter/method name. |
| **Repositories** | `src/modules/pm/repositories/task-extras.repository.ts` | Replace `findWorkspaceMember` with `findOrgMember`. |
| **Validators** | `src/core/validators/org.validator.ts` | Remove `workspaceName` field from `setupOrgSchema`. |
| **Validators** | `src/core/validators/rbac.validator.ts` | Remove `"WORKSPACE"` from `scopeType` enum in `assignRoleSchema`. |
| **Extensions** | `src/lib/prisma-extensions/audit-log.extension.ts` | Remove `Workspace` mapping from `modelMapping` and `resolveContext`. |
| **Templates** | `src/templates/emails/welcome.ts` | Update copy from "your workspace" to "your organization". |
| **Seeds** | `src/scripts/seed-test-data.ts` | Purge workspace creation and `workspaceMember` upserts. |
| **Seeds** | `src/scripts/seed-templates.ts` | Update checklist template seeder from `prisma.workspace.findMany()` to `prisma.organization.findMany()`. |
| **Tests (Dead)** | `tests/unit/workspace.repository.test.ts` | Delete dead test file. |
| **Tests (Dead)** | `tests/unit/workspace.service.test.ts` | Delete dead test file. |
| **Tests (Dead)** | `tests/integration/workspace.routes.test.ts` | Delete dead test file. |
| **Tests (Mocks)** | `tests/helpers/factories.ts`, `tests/helpers/db.ts`, unit & integration tests | Remove `createWorkspace` factory, update test mock calls targeting workspace. |

---

## 2. Line-by-Line Fix Instructions for `m2_worker_1`

### 2.1 Security & Middlewares

#### `src/core/middleware/project-access.middleware.ts`
- **Lines 30-33**: Rename interface `WorkspaceAdminContext` to `OrgAdminContext` (export alias for backward compatibility):
  ```ts
  export interface WorkspaceAdminContext {
    activeOrgId: string;
    userId: string;
  }
  export type OrgAdminContext = WorkspaceAdminContext;
  ```
- **Lines 63-82**: Update default permission in `verifyWorkspaceAdmin`:
  Change `requiredPermission: string = "workspace:update"` to `requiredPermission: string = "organization:update"`.

#### `src/core/middleware/rbac.middleware.ts`
- **Line 85**: Change `organizationIdMatch` regex:
  ```ts
  const organizationIdMatch = req.path.match(/\/(?:organizations|workspaces)\/([^/]+)/);
  ```
- **Lines 144-148**: Remove `else if (parts[0] === "workspaces")` block from `mapRouteToPermission`.

---

### 2.2 Routing & Router Index

#### `src/routes/v1/index.ts`
- **Line 17**: Delete `import { workspaceRoutes } from "@/routes/v1/workspace.routes";`.
- **Line 28**: Delete `apiV1Routes.use("/workspaces", workspaceRoutes);`.

#### `src/routes/v1/project.routes.ts`
- **Line 6**: Delete `import { workspaceController } from "@/modules/admin/controllers/workspace.controller";`.
- **Lines 22-31**: Replace `/workspaces/:organizationId/projects` with `/organizations/:organizationId/projects`.
- **Lines 38-42**: Delete route block for `/organizations/:organizationId/workspaces`.

#### `src/routes/v1/objective.routes.ts`
- **Line 20**: Replace `/workspaces/:organizationId/objectives` with `/organizations/:organizationId/objectives`.

#### `src/routes/v1/portfolio.routes.ts`
- **Lines 20 & 27**: Replace `/workspaces/:organizationId/portfolios` with `/organizations/:organizationId/portfolios`.

#### `src/routes/v1/media.routes.ts`
- **Lines 24-28**: Replace `/workspace/:id/icon` with `/organization/:id/logo` or purge workspace icon route.

---

### 2.3 Controllers & Services

#### `src/modules/pm/controllers/kpi.controller.ts`
- **Line 49**: Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique({ where: { id: organizationId } })`.
- **Line 55**: Change exception message to `"Organization not found"`.
- **Line 84**: Replace `prisma.workspaceMember.findMany` with `prisma.member.findMany({ where: { organizationId } })`.
- **Line 237**: Replace `prisma.workspaceMember.findFirst` with `prisma.member.findFirst({ where: { organizationId, userId } })`.
- **Line 242**: Change exception message to `"Member not found"`.
- **Line 294**: Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique`.
- **Line 364**: Update log/response text from `"All workspace projects fetched successfully"` to `"All organization projects fetched successfully"`.

#### `src/modules/pm/controllers/checklist-template.controller.ts`
- **Lines 23-28**: Replace `prisma.workspace.findUnique` check with `prisma.organization.findUnique({ where: { id: organizationId } })` and error message `"Organization not found"`.

#### `src/modules/pm/controllers/objective.controller.ts`
- **Lines 30-36**: Replace `prisma.workspace.findUnique` check with `prisma.organization.findUnique({ where: { id: organizationId } })` and error message `"Organization not found"`.

#### `src/modules/pm/controllers/project.controller.ts`
- Keep `verifyWorkspaceAdmin` calls working via backwards compatible function alias in `project-access.middleware.ts`.

#### `src/modules/admin/controllers/rbac.controller.ts`
- **Lines 19-24**: Remove `if (scopeType === "WORKSPACE")` block in `resolveScopeContext`.

#### `src/modules/core/controllers/search.controller.ts`
- **Line 27**: Remove `workspaces: [],` property.

#### `src/modules/admin/services/rbac.service.ts`
- **Lines 188, 200**: Purge `"WORKSPACE"` from `scopeType` union definition.
- **Lines 394, 422-430**: In `resolveContextAndCreator`, remove `resolvedWorkspaceId` lookup and remove `{ type: "WORKSPACE", id: resolvedWorkspaceId }` from `scopes`.

#### `src/modules/core/services/search.service.ts`
- **Lines 6, 60**: Purge `workspaces` from return object (`{ projects, tasks }`).
- **Lines 12-23**: Purge `const workspaces` raw SQL query.
- **Lines 28, 31**: In `projects` raw SQL query, remove `JOIN workspaces w ON w.id = p.workspace_id` and remove `workspace` JSON object.
- **Lines 45, 50**: In `tasks` raw SQL query, remove `JOIN workspaces w ON w.id = p.workspace_id` and remove `workspace` nested object.

#### `src/modules/core/services/media.service.ts`
- **Lines 71-109**: In `uploadWorkspaceIcon`, update permission string to `"organization:update"`, update `coreMediaService.addMedia` model type to `"Organization"`, and call `mediaRepository.updateOrgLogo`.

#### `src/modules/pm/services/project.service.ts`
- **Lines 135-136**: Replace `const workspace = await projectRepository.findWorkspaceById(organizationId); const resolvedOrgId = workspace?.organizationId ?? activeOrgId;` with `const resolvedOrgId = organizationId || activeOrgId;`.
- **Lines 341-349**: In `addProjectMembers`, replace `findWorkspaceMembers` check with `prisma.member.findMany({ where: { organizationId, userId: { in: userIds } } })`.

#### `src/modules/pm/services/task.service.ts`
- **Lines 185-197**: Remove `workspace: { select: { kpiEnabled: true } }` from `select`. Check `project` organizationId instead.
- **Lines 259-263**: Remove `isWorkspaceAdmin` check; set `isAdmin = isOrgAdmin`.
- **Lines 760-772**: Remove `workspace` lookup in status change KPI check.

#### `src/modules/admin/services/org.service.ts`
- **Line 11**: Remove `workspaceName` required field from `setupOrganization`.
- **Lines 41-47**: Pass data without `workspaceName`.

#### `src/modules/admin/services/audit-log.service.ts`
- **Line 326**: Change `workspace-${organizationId}` to `org-${organizationId}`.
- **Line 343**: Change `const contextText = organizationId ? "workspace" : "organization";` to `const contextText = "organization";`.

---

### 2.4 Repositories, Extension & Validators

#### `src/modules/admin/repositories/rbac.repository.ts`
- **Lines 9-16, 127-134, 242-247, 339, 427, 454**: Remove all `"workspace:*"` permission strings from `DEFAULT_ROLES`.

#### `src/modules/admin/repositories/org.repository.ts`
- **Lines 43, 87-96, 103**: In `createOrganizationWithOwnerAndWorkspace`, delete `const workspace = await tx.workspace.create(...)` block and return `{ org }`.

#### `src/modules/core/repositories/media.repository.ts`
- **Lines 20-32**: Delete `findWorkspaceMember`.
- **Lines 40-45**: Update `updateWorkspaceIcon` to `updateOrgLogo` targeting `prisma.organization.update`.

#### `src/modules/pm/repositories/project.repository.ts`
- **Lines 16-21**: Delete `findWorkspaceById`.
- **Lines 384-392**: Update `findWorkspaceMembers` to `findOrgMembers` querying `prisma.member.findMany`.

#### `src/modules/pm/repositories/task.repository.ts`
- **Lines 297-305**: Update `findWorkspaceMember` to return `this.findMember(organizationId, userId)`.

#### `src/modules/pm/repositories/task-extras.repository.ts`
- **Lines 206-210**: Update `findWorkspaceMember` to call `findOrgMember`.

#### `src/lib/prisma-extensions/audit-log.extension.ts`
- **Line 17**: Delete `Workspace: { entityType: "WORKSPACE", label: "workspace" },`.
- **Lines 238-242**: Delete `if (model === "Workspace")` check.

#### `src/core/validators/org.validator.ts`
- **Line 14**: Delete `workspaceName` field from `setupOrgSchema`.

#### `src/core/validators/rbac.validator.ts`
- **Line 22**: Delete `"WORKSPACE"` from `scopeType` Zod enum.

#### `src/templates/emails/welcome.ts`
- **Line 29**: Replace "your workspace" with "your organization".

---

### 2.5 Seed Scripts

#### `src/scripts/seed-test-data.ts`
- **Lines 253-290**: Remove workspace creation block (`let workspace = await prisma.workspace...`) and workspace member seeding (`prisma.workspaceMember.upsert`).

#### `src/scripts/seed-templates.ts`
- **Lines 237-260**: Change `const workspaces = await prisma.workspace.findMany();` to `const organizations = await prisma.organization.findMany();` and map checklist templates directly to `organizationId`.

---

### 2.6 Test Suite Purge & Refactoring

#### 1. Delete Dead Workspace Test Files
- Delete `tests/unit/workspace.repository.test.ts`
- Delete `tests/unit/workspace.service.test.ts`
- Delete `tests/integration/workspace.routes.test.ts`

#### 2. Update Mocks & Test Helpers
- In `tests/helpers/factories.ts`: Delete `createWorkspace` function; remove `workspaceId` property from `createProject`.
- In `tests/helpers/db.ts`: Remove workspace/workspaceMember mocks if unused.
- In `tests/kpi.controller.test.ts`: Replace `prismaMock.workspace.findUnique` with `prismaMock.organization.findUnique` and `prismaMock.workspaceMember.findMany` with `prismaMock.member.findMany`.
- In `tests/objective.controller.test.ts`: Replace `prismaMock.workspace.findUnique` with `prismaMock.organization.findUnique`.
- In `tests/integration/search.routes.test.ts`: Remove assertions on `res.body.data.workspaces`.
- In `tests/integration/org.routes.test.ts`: Remove `workspaceName` payload and `prismaMock.workspace.create` mock setup.
- In `tests/task.controller.test.ts` & `task-extras.controller.test.ts`: Replace `workspaceMember` mock expectations with `member`.

---

## 3. Verification & Compliance Checklist

After `m2_worker_1` executes these changes:

1. **Compilation Verification**:
   ```bash
   npx tsc --noEmit
   ```
   Must complete with 0 TypeScript compilation errors.

2. **Test Suite Verification**:
   ```bash
   npx vitest run
   ```
   All remaining unit and integration tests must pass without missing model or database field exceptions.
