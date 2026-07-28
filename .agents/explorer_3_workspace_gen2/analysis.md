# Workspace & WorkspaceMember Purge — Comprehensive Analysis Report

## Executive Summary

Following the migration of the Prisma database schema to a Modular Monolith architecture with soft links, the `Workspace` and `WorkspaceMember` models have been completely removed from `prisma/schema.prisma`. 

This read-only investigation cataloged **38 source/script files** and **35 test files** across `veylo-express-backend` that still reference `Workspace` or `WorkspaceMember`. Left unaddressed, these references trigger TypeScript compilation errors (`npx tsc --noEmit`) and runtime failures when querying deleted Prisma models or tables (`workspaces`, `workspace_members`).

This report presents an itemized catalog of all remaining references, an architectural assessment of security middleware and RBAC impact, and step-by-step instructions for safely purging Workspace logic while preserving routing integrity and security.

---

## 1. Catalog of Remaining `Workspace` / `WorkspaceMember` References

### 1.1 Security & Access Middlewares

| File Path | Line Numbers | Context / Description |
| :--- | :--- | :--- |
| `src/core/middleware/project-access.middleware.ts` | 31-34, 64-84 | `WorkspaceAdminContext` interface & `verifyWorkspaceAdmin()` helper function. Default permission is set to `"workspace:update"`. |
| `src/core/middleware/rbac.middleware.ts` | 88, 107, 148-152 | `organizationIdMatch` matching `/workspaces/([^/]+)`, setting `context.organizationId`, and mapping route `workspaces` to resource `"workspace"` with actions `invite-members` and `remove-members`. |

### 1.2 Routing & Router Index

| File Path | Line Numbers | Context / Description |
| :--- | :--- | :--- |
| `src/routes/v1/index.ts` | 17, 28 | Imports missing `workspaceRoutes` from `@/routes/v1/workspace.routes` and mounts `apiV1Routes.use("/workspaces", workspaceRoutes)`. |
| `src/routes/v1/project.routes.ts` | 6, 24, 29, 40-43 | Imports missing `workspaceController` from `@/modules/admin/controllers/workspace.controller`. Routes use `/workspaces/:organizationId/projects` and legacy `/organizations/:organizationId/workspaces`. |
| `src/routes/v1/objective.routes.ts` | 21 | Route parameterized as `/workspaces/:organizationId/objectives`. |
| `src/routes/v1/portfolio.routes.ts` | 21, 28 | Routes parameterized as `/workspaces/:organizationId/portfolios`. |
| `src/routes/v1/media.routes.ts` | 24-27 | Route `/workspace/:id/icon` bound to `mediaController.uploadWorkspaceIcon`. |

### 1.3 Controllers

| File Path | Line Numbers | Context / Description |
| :--- | :--- | :--- |
| `src/modules/pm/controllers/kpi.controller.ts` | 49-55, 84-88, 136, 237-242, 294-302, 328, 358, 365 | Queries `prisma.workspace.findUnique`, `prisma.workspaceMember.findMany`, `prisma.workspaceMember.findFirst`, checks `workspace.kpiEnabled`, and formats workspace project output. |
| `src/modules/pm/controllers/checklist-template.controller.ts` | 23-28, 36 | Queries `prisma.workspace.findUnique` to check existence and resolve `organizationId`. |
| `src/modules/pm/controllers/objective.controller.ts` | 30-35, 43, 61 | Queries `prisma.workspace.findUnique` to validate workspace before fetching objectives. |
| `src/modules/pm/controllers/project.controller.ts` | 7, 26, 80 | Imports and invokes `verifyWorkspaceAdmin(req, organizationId)`. |
| `src/modules/admin/controllers/rbac.controller.ts` | 19-20, 35-39, 136, 194, 353, 422 | Uses `scopeType === "WORKSPACE"`, queries `prisma.workspace.findUnique` and `prisma.workspace.findFirst` for fallback audit logs. |
| `src/modules/admin/controllers/audit-log.controller.ts` | 16 | JSDoc comment referencing workspace audit logs. |
| `src/modules/core/controllers/media.controller.ts` | 55, 75, 82 | Handler `uploadWorkspaceIcon` invoking `mediaService.uploadWorkspaceIcon`. |
| `src/modules/core/controllers/search.controller.ts` | 27 | Returns `workspaces: []` in empty global search result structure. |

### 1.4 Services & Repositories

| File Path | Line Numbers | Context / Description |
| :--- | :--- | :--- |
| `src/modules/admin/services/rbac.service.ts` | 188, 200, 397, 420, 426-434, 451-452, 466 | Type definitions include `"WORKSPACE"` scope; `resolveHierarchy` checks `resolvedWorkspaceId`, queries `prisma.workspace.findUnique`, and appends `{ type: "WORKSPACE", id }` scope. |
| `src/modules/admin/repositories/rbac.repository.ts` | 9-16, 127-134, 242-247, 339, 427, 454 | Defines permissions `"workspace:read"`, `"workspace:create"`, `"workspace:update"`, `"workspace:delete"`, `"workspace:restore"`, `"workspace:force-delete"`, `"workspace:invite-members"`, `"workspace:remove-members"`, and default `workspace_admin` role. |
| `src/modules/admin/repositories/org.repository.ts` | 43, 46, 50, 87, 103 | Method `createOrganizationWithOwnerAndWorkspace` executes `tx.workspace.create(...)`. |
| `src/modules/admin/services/org.service.ts` | 11, 40-44 | Method `createOrganization` passes `workspaceName` to `orgRepository`. |
| `src/modules/admin/services/audit-log.service.ts` | 335, 352 | String formatting `workspace-${organizationId}` and context text conditional. |
| `src/modules/core/services/search.service.ts` | 6, 12-23, 28, 31, 45, 50, 60 | Raw SQL (`prisma.$queryRaw`) querying `workspaces` table and `workspace_members` table, and `JOIN workspaces w ON w.id = p.workspace_id`. |
| `src/modules/core/services/media.service.ts` | 71, 83, 90, 95, 104, 107 | Method `uploadWorkspaceIcon` authorizing `"workspace:update"` and updating `mediaRepository.updateWorkspaceIcon`. |
| `src/modules/core/repositories/media.repository.ts` | 20, 25, 29, 40, 41 | `findWorkspaceMember` querying `prisma.workspaceMember.findFirst`, `updateWorkspaceIcon` querying `prisma.workspace.update`. |
| `src/modules/pm/repositories/project.repository.ts` | 16-17, 384-386 | `findWorkspaceById` querying `prisma.workspace.findUnique`; `findWorkspaceMembers` querying `prisma.workspaceMember.findMany`. |
| `src/modules/pm/repositories/task.repository.ts` | 297-299 | `findWorkspaceMember` querying `prisma.workspaceMember.findFirst`. |
| `src/modules/pm/repositories/objective.repository.ts` | 4 | `findObjectivesByWorkspace` querying objectives where `organizationId` matched workspace ID. |
| `src/modules/pm/repositories/task-extras.repository.ts` | 199, 206, 207 | `findWorkspaceMember` querying `prisma.workspaceMember.findFirst`. |
| `src/modules/pm/services/project.service.ts` | 134-136, 333, 341-348 | Resolves `organizationId` from workspace; verifies project member user IDs against `findWorkspaceMembers`. |
| `src/modules/pm/services/objective.service.ts` | 6 | Calls `objectiveRepository.findObjectivesByWorkspace`. |
| `src/modules/pm/services/task.service.ts` | 188, 197, 204, 260, 264, 765, 774, 805, 820, 837, 850, 872 | References `project.workspace.kpiEnabled`, `organizationId: project.workspace.id`, and `findWorkspaceMember`. |

### 1.5 Prisma Extensions, Validators, Templates

| File Path | Line Numbers | Context / Description |
| :--- | :--- | :--- |
| `src/lib/prisma-extensions/audit-log.extension.ts` | 17, 244-248 | `modelMapping` contains `Workspace: { entityType: "WORKSPACE", label: "workspace" }`; `resolveContext` checks `if (model === "Workspace")`. |
| `src/core/validators/checklist-template.validator.ts` | 9 | Error message reading `"Invalid workspace ID"`. |
| `src/core/validators/rbac.validator.ts` | 22 | Zod enum includes `"WORKSPACE"`. |
| `src/core/validators/org.validator.ts` | 14 | Zod schema contains `workspaceName: z.string().min(2).optional().default("Default")`. |
| `src/templates/emails/welcome.ts` | 35 | Email copy mentioning workspace setup. |

### 1.6 Seed Scripts

| File Path | Line Numbers | Context / Description |
| :--- | :--- | :--- |
| `src/scripts/seed-test-data.ts` | 253-287, 320 | Creates seed workspace (`prisma.workspace.findFirst` / `create`) and workspace members (`prisma.workspaceMember.upsert`). |
| `src/scripts/seed-templates.ts` | 237-238 | Queries `prisma.workspace.findMany()` to attach default checklist templates. |
| `src/scripts/seed-docs.ts` | 18, 117, 248 | Text strings referring to "collaborative document workspace". |

### 1.7 Test Suite (35 Files)

- `tests/unit/workspace.repository.test.ts` (Dead file test for deleted repository)
- `tests/unit/workspace.service.test.ts` (Dead file test for deleted service)
- `tests/integration/workspace.routes.test.ts` (Dead file test for deleted route module)
- `tests/kpi.controller.test.ts`
- `tests/objective.controller.test.ts`
- `tests/task.controller.test.ts`
- `tests/task-extras.controller.test.ts`
- `tests/project.controller.test.ts`
- `tests/rbac.controller.test.ts`
- `tests/org.controller.test.ts`
- `tests/integration/search.routes.test.ts`
- `tests/integration/org.routes.test.ts`
- `tests/integration/task.routes.test.ts`
- `tests/integration/project.routes.test.ts`
- `tests/integration/objective.routes.test.ts`
- `tests/integration/media.routes.test.ts`
- `tests/unit/app-media.service.test.ts`
- `tests/unit/project-access.middleware.test.ts`
- `tests/unit/task.service.test.ts`
- `tests/unit/task-extras.repository.test.ts`
- `tests/unit/org.service.test.ts`
- `tests/unit/project.service.test.ts`
- `tests/unit/task-extras.service.test.ts`
- `tests/unit/rbac.repository.test.ts`
- `tests/unit/portfolio.service.test.ts`
- `tests/unit/project.repository.test.ts`
- `tests/unit/media.repository.test.ts`
- `tests/unit/checklist-template.service.test.ts`
- `tests/unit/objective.repository.test.ts`
- `tests/unit/search.service.test.ts`
- `tests/unit/task.repository.test.ts`
- `tests/unit/objective.service.test.ts`
- `tests/unit/audit-log.service.test.ts`
- `tests/helpers/factories.ts`
- `tests/helpers/db.ts`

---

## 2. Detailed Modification Plan for Purging Workspace Logic

### Phase 1: Security Middlewares & RBAC Service
1. **`src/core/middleware/project-access.middleware.ts`**:
   - Update `verifyWorkspaceAdmin` to `verifyOrgAdmin` (or keep alias for backwards compatibility).
   - Change default required permission from `"workspace:update"` to `"organization:update"`.
   - Remove workspace-specific context interfaces.
2. **`src/core/middleware/rbac.middleware.ts`**:
   - Remove matching `/workspaces/` route regex.
   - Remove `"workspace"` resource mapping and action mappings (`workspace:invite-members`, `workspace:remove-members`).
3. **`src/modules/admin/services/rbac.service.ts`**:
   - Remove `"WORKSPACE"` from scope type union (`"SYSTEM" | "ORGANIZATION" | "DEPARTMENT" | "PROJECT"`).
   - In `resolveHierarchy`: Remove `resolvedWorkspaceId` variable and `prisma.workspace` lookup. Projects map directly to `organizationId`.
4. **`src/modules/admin/repositories/rbac.repository.ts`**:
   - Remove `"workspace:*"` permission strings from initial seeding arrays and system roles.

### Phase 2: Router & API Routes
1. **`src/routes/v1/index.ts`**:
   - Remove import of `workspaceRoutes` and line `apiV1Routes.use("/workspaces", workspaceRoutes)`.
2. **`src/routes/v1/project.routes.ts`**:
   - Remove import of `workspaceController`.
   - Replace `/workspaces/:organizationId/projects` with `/organizations/:organizationId/projects`.
   - Remove `/organizations/:organizationId/workspaces` route handler.
3. **`src/routes/v1/objective.routes.ts`**:
   - Replace `/workspaces/:organizationId/objectives` with `/organizations/:organizationId/objectives`.
4. **`src/routes/v1/portfolio.routes.ts`**:
   - Replace `/workspaces/:organizationId/portfolios` with `/organizations/:organizationId/portfolios`.
5. **`src/routes/v1/media.routes.ts`**:
   - Replace `/workspace/:id/icon` with `/organization/:id/icon` or purge icon upload handler.

### Phase 3: Controllers & Services (PM, Admin, Core)
1. **`src/modules/pm/controllers/kpi.controller.ts`**:
   - Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique`.
   - Replace `prisma.workspaceMember.findMany` / `findFirst` with `prisma.member.findMany` / `findFirst` (Organization `Member`).
2. **`src/modules/pm/controllers/checklist-template.controller.ts` & `objective.controller.ts`**:
   - Replace `prisma.workspace.findUnique` check with `prisma.organization.findUnique`.
3. **`src/modules/pm/services/project.service.ts`**:
   - Remove `findWorkspaceById` calls.
   - Replace `findWorkspaceMembers` check with `prisma.member.findMany` (Organization member validation).
4. **`src/modules/pm/services/task.service.ts`**:
   - Replace `project.workspace` and `workspaceMember` checks with direct `organizationId` and `prisma.member` checks.
5. **`src/modules/core/services/search.service.ts`**:
   - Remove raw SQL `workspaces` table query and `JOIN workspaces w ON w.id = p.workspace_id`.
   - Return `{ projects, tasks }` without workspace wrapper metadata.
6. **`src/modules/core/services/media.service.ts` & `media.repository.ts`**:
   - Update `uploadWorkspaceIcon` / `updateWorkspaceIcon` to target `Organization.logo` / `prisma.organization.update`.

### Phase 4: Extensions, Validators, Seed Scripts & Tests
1. **`src/lib/prisma-extensions/audit-log.extension.ts`**:
   - Remove `Workspace` entry from `modelMapping` and `if (model === "Workspace")` check.
2. **Validators**:
   - In `org.validator.ts`, remove `workspaceName`.
   - In `rbac.validator.ts`, remove `"WORKSPACE"` from Zod enum.
   - In `checklist-template.validator.ts`, fix error message text to `"Invalid organization ID"`.
3. **Seed Scripts (`seed-test-data.ts`, `seed-templates.ts`)**:
   - Remove workspace creation and workspace member seeding. Direct project creation to target Organization directly.
4. **Test Suite**:
   - Delete obsolete workspace test files (`tests/unit/workspace.repository.test.ts`, `tests/unit/workspace.service.test.ts`, `tests/integration/workspace.routes.test.ts`).
   - Refactor remaining 32 test files to mock `prisma.organization` and `prisma.member` instead of workspace entities.

---

## 3. Verification Plan

1. **Compilation Check**: Run `npx tsc --noEmit` from the project root. Expect 0 errors related to `Workspace` or `WorkspaceMember`.
2. **Test Suite Execution**: Run `npx vitest run` to verify that unit and integration tests pass without missing model errors.
