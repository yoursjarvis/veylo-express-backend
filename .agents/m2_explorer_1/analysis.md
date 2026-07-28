# Milestone 2 (M2) — Workspace & WorkspaceMember Purge Analysis Report

## Executive Summary

Following the migration of the Prisma database schema to a Modular Monolith architecture with Soft Links, `Workspace` and `WorkspaceMember` abstractions have been completely removed from `prisma/schema.prisma`. 

This read-only investigation cataloged **37 source/script files** and **35 test files** across `veylo-express-backend` that still contain legacy references to `Workspace` or `WorkspaceMember`. Left unaddressed, these references cause TypeScript compilation errors (`npx tsc --noEmit`) and runtime failures when querying deleted Prisma models or tables (`workspaces`, `workspace_members`).

This document provides concrete, line-by-line instructions for `m2_worker_1` to safely strip all Workspace/WorkspaceMember logic, update API routes from `/workspaces/...` to `/organizations/...`, update security middlewares and RBAC models, and purge obsolete test suites.

---

## 1. Dead Files to be Deleted

The following 3 test files target deleted controllers, services, repositories, and routes (`workspace.controller.ts`, `workspace.repository.ts`, `workspace.service.ts`, `workspace.routes.ts`) that no longer exist in `src/`. They must be deleted:

1. `tests/unit/workspace.repository.test.ts`
2. `tests/unit/workspace.service.test.ts`
3. `tests/integration/workspace.routes.test.ts`

---

## 2. Line-by-Line Fix Instructions for Source Files (37 Files)

### Category 2.1: Security Middlewares & RBAC System

#### 1. `src/core/middleware/project-access.middleware.ts`
- **Lines 30-33**: Rename interface `WorkspaceAdminContext` to `OrgAdminContext` (or provide `export type WorkspaceAdminContext = OrgAdminContext;` alias for compatibility).
- **Line 63-66**: Rename helper `verifyWorkspaceAdmin` to `verifyOrgAdmin` (or keep `verifyWorkspaceAdmin` as an alias/export). Update default permission parameter from `"workspace:update"` to `"organization:update"`.

#### 2. `src/core/middleware/rbac.middleware.ts`
- **Line 85**: Change `req.path.match(/\/workspaces\/([^/]+)/)` to match `/organizations/` routes: `req.path.match(/\/organizations\/([^/]+)/)`.
- **Lines 144-148**: Delete the `else if (parts[0] === "workspaces")` branch that maps route `workspaces` to resource `"workspace"` with actions `invite-members` and `remove-members`.

#### 3. `src/modules/admin/services/rbac.service.ts`
- **Lines 188 & 200**: Update union type `scopeType` to `"SYSTEM" | "ORGANIZATION" | "DEPARTMENT" | "PROJECT"` (remove `"WORKSPACE"`).
- **Line 394**: Delete `let resolvedWorkspaceId: string | null | undefined = context.organizationId;`.
- **Lines 421-430**: Delete step 3 (`Resolve hierarchy upwards from organizationId` using `prisma.workspace.findUnique`).
- **Lines 447-448**: Remove `if (resolvedWorkspaceId) scopes.push({ type: "WORKSPACE", id: resolvedWorkspaceId });`.
- **Lines 458-466**: Remove `resolvedWorkspaceId` from return object of `resolveContextAndCreator`.

#### 4. `src/modules/admin/repositories/rbac.repository.ts`
- **Lines 9-16**: In `owner` role definition, remove all `"workspace:*"` permission strings (`workspace:read`, `workspace:create`, `workspace:update`, `workspace:delete`, `workspace:restore`, `workspace:force-delete`, `workspace:invite-members`, `workspace:remove-members`).
- **Lines 127-134**: In `admin` role definition, remove all `"workspace:*"` permission strings.
- **Lines 242-334**: Remove `workspace_admin` system role definition from `DEFAULT_ROLES` array.
- **Line 339**: In `project_admin` role definition, remove `"workspace:read"`.
- **Line 427**: In `member` role definition, remove `"workspace:read"`.
- **Line 454**: In `guest` role definition, remove `"workspace:read"`.

#### 5. `src/core/validators/rbac.validator.ts`
- **Line 22**: Remove `"WORKSPACE"` from Zod enum `z.enum(["SYSTEM", "ORGANIZATION", "DEPARTMENT", "PROJECT"])`.

#### 6. `src/modules/admin/controllers/rbac.controller.ts`
- **Lines 19-24**: In `resolveScopeContext`, remove `if (scopeType === "WORKSPACE") { ... }` block.
- **Lines 353 & 412**: Remove `else if (validatedData.scopeType === "WORKSPACE") { context.organizationId = validatedData.scopeId; }` conditionals.

---

### Category 2.2: Routes & Router Index

#### 7. `src/routes/v1/index.ts`
- **Line 17**: Delete `import { workspaceRoutes } from "@/routes/v1/workspace.routes";`.
- **Line 28**: Delete `apiV1Routes.use("/workspaces", workspaceRoutes);`.

#### 8. `src/routes/v1/project.routes.ts`
- **Line 6**: Delete `import { workspaceController } from "@/modules/admin/controllers/workspace.controller";`.
- **Lines 22-31**: Change `/workspaces/:organizationId/projects` to `/organizations/:organizationId/projects`.
- **Lines 38-42**: Delete route block for `/organizations/:organizationId/workspaces`.

#### 9. `src/routes/v1/objective.routes.ts`
- **Line 20**: Change `/workspaces/:organizationId/objectives` to `/organizations/:organizationId/objectives`.

#### 10. `src/routes/v1/portfolio.routes.ts`
- **Lines 20 & 27**: Change `/workspaces/:organizationId/portfolios` to `/organizations/:organizationId/portfolios`.

#### 11. `src/routes/v1/media.routes.ts`
- **Lines 24-28**: Delete `/workspace/:id/icon` route block and `mediaController.uploadWorkspaceIcon` reference.

---

### Category 2.3: Controllers

#### 12. `src/modules/pm/controllers/kpi.controller.ts`
- **Lines 49-56**: Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique({ where: { id: organizationId } })`. Throw `"Organization not found"` if null.
- **Lines 84-88**: Replace `prisma.workspaceMember.findMany` with `prisma.member.findMany({ where: { organizationId } })`.
- **Lines 237-243**: Replace `prisma.workspaceMember.findFirst` with `prisma.member.findFirst({ where: { organizationId, userId } })`. Throw `"Organization member not found"`.
- **Lines 294-304**: Replace `prisma.workspace.findUnique` check with `prisma.organization.findUnique`.
- **Line 364**: Update success response message to `"All organization projects fetched successfully"`.

#### 13. `src/modules/pm/controllers/checklist-template.controller.ts`
- **Lines 23-29**: Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique({ where: { id: organizationId } })`. Throw `"Organization not found"`.

#### 14. `src/modules/pm/controllers/objective.controller.ts`
- **Lines 30-36**: Replace `prisma.workspace.findUnique` with `prisma.organization.findUnique({ where: { id: organizationId } })`. Throw `"Organization not found"`.

#### 15. `src/modules/pm/controllers/project.controller.ts`
- **Lines 7, 26, 79**: Update imports/calls from `verifyWorkspaceAdmin` to `verifyOrgAdmin` (or keep exported alias).

#### 16. `src/modules/admin/controllers/audit-log.controller.ts`
- **Line 16**: Update JSDoc comment from "workspace audit logs" to "organization audit logs".

#### 17. `src/modules/core/controllers/media.controller.ts`
- **Lines 55-83**: Remove `uploadWorkspaceIcon` handler completely.

#### 18. `src/modules/core/controllers/search.controller.ts`
- **Line 27**: Remove `workspaces: [],` from empty result object.

---

### Category 2.4: Services & Repositories

#### 19. `src/modules/admin/repositories/org.repository.ts`
- **Line 43**: Rename method `createOrganizationWithOwnerAndWorkspace` to `createOrganizationWithOwner`.
- **Lines 46 & 50**: Remove `workspaceName` parameter.
- **Lines 87-96**: Delete `const workspace = await tx.workspace.create(...)`.
- **Line 103**: Return `{ org }` instead of `{ org, workspace }`.

#### 20. `src/modules/admin/services/org.service.ts`
- **Line 11**: Remove `workspaceName` requirement from input interface.
- **Lines 41-47**: Call `orgRepository.createOrganizationWithOwner` without `workspaceName`.

#### 21. `src/modules/admin/services/audit-log.service.ts`
- **Line 326**: Change `workspace-${organizationId}` to `org-${organizationId}`.
- **Line 343**: Change `organizationId ? "workspace" : "organization"` to `"organization"`.

#### 22. `src/modules/core/services/search.service.ts`
- **Line 6**: Update return signature to `{ projects: [], tasks: [] }`.
- **Lines 12-23**: Delete `workspaces` SQL query.
- **Lines 25-38**: In `projects` query, remove `JOIN workspaces w ON w.id = p.workspace_id` and remove `workspace` JSON object projection.
- **Lines 40-57**: In `tasks` query, remove `JOIN workspaces w ON w.id = p.workspace_id` and remove workspace JSON object.
- **Lines 59-63**: Return `{ projects, tasks }`.

#### 23. `src/modules/core/services/media.service.ts`
- **Lines 71-109**: Delete `uploadWorkspaceIcon` method.

#### 24. `src/modules/core/repositories/media.repository.ts`
- **Lines 20-32**: Delete `findWorkspaceMember` repository method.
- **Lines 40-45**: Delete `updateWorkspaceIcon` repository method.

#### 25. `src/modules/pm/repositories/project.repository.ts`
- **Lines 16-21**: Delete `findWorkspaceById` method.
- **Lines 384-392**: Rename `findWorkspaceMembers` to `findOrgMembers` and replace `prisma.workspaceMember.findMany` with `prisma.member.findMany`.

#### 26. `src/modules/pm/repositories/task.repository.ts`
- **Lines 297-305**: Delete `findWorkspaceMember` method (or delegate to `findMember`).

#### 27. `src/modules/pm/repositories/objective.repository.ts`
- **Line 4**: Rename `findObjectivesByWorkspace` to `findObjectivesByOrg`.

#### 28. `src/modules/pm/repositories/task-extras.repository.ts`
- **Lines 206-210**: Delete `findWorkspaceMember` method.

#### 29. `src/modules/pm/services/project.service.ts`
- **Lines 134-136**: Replace `projectRepository.findWorkspaceById(organizationId)` lookup with `const resolvedOrgId = organizationId || activeOrgId;`.
- **Lines 340-349**: In `addProjectMembers`, replace `findWorkspaceMembers` check with `prisma.member.findMany` check. Update error message to `"One or more users are not members of this organization."`.

#### 30. `src/modules/pm/services/objective.service.ts`
- **Line 6**: Update call to `objectiveRepository.findObjectivesByOrg`.

#### 31. `src/modules/pm/services/task.service.ts`
- **Lines 185-197**: In `createTask`, remove `workspace` select on `pMProject.findUnique`.
- **Lines 259-264**: In `getTasks`, remove `isWorkspaceAdmin` check to `taskRepository.findWorkspaceMember`. Set `isAdmin = isOrgAdmin;`.
- **Lines 760-772**: In `updateTask`, remove `workspace` select on `pMProject.findUnique`.

---

### Category 2.5: Extensions, Validators, Templates & Seeds

#### 32. `src/lib/prisma-extensions/audit-log.extension.ts`
- **Line 17**: Remove `Workspace: { entityType: "WORKSPACE", label: "workspace" },` from `modelMapping`.
- **Lines 238-242**: Remove `if (model === "Workspace") { ... }` resolution block.

#### 33. `src/core/validators/checklist-template.validator.ts`
- Ensure error message for `organizationId` reads `"Invalid organization ID"`.

#### 34. `src/core/validators/org.validator.ts`
- **Line 14**: Remove `workspaceName` or make optional without default.

#### 35. `src/templates/emails/welcome.ts`
- Update copy references from "workspace" to "organization" if appropriate.

#### 36. `src/scripts/seed-test-data.ts`
- **Lines 253-290**: Remove workspace creation (`prisma.workspace.create`) and workspace member seeding (`prisma.workspaceMember.upsert`).

#### 37. `src/scripts/seed-templates.ts`
- **Lines 237-259**: Replace `prisma.workspace.findMany()` with `prisma.organization.findMany()` and set `organizationId: org.id`.

---

## 3. Test Suite Modification Plan (35 Files)

1. `tests/helpers/db.ts`: Remove `workspaceMember` and `workspace` mocks from `prismaMock`.
2. `tests/helpers/factories.ts`: Remove `createWorkspace` function and `workspaceId` property from `createProject`.
3. Update unit and integration tests to replace `prismaMock.workspace` and `prismaMock.workspaceMember` with `prismaMock.organization` and `prismaMock.member`.
4. Update route test paths from `/workspaces/:orgId/...` to `/organizations/:orgId/...`.

---

## 4. Verification Plan

1. **Compilation Check**: Run `npx tsc --noEmit` from `/home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend` to verify 0 Workspace/WorkspaceMember compilation errors.
2. **Test Suite Verification**: Run `npx vitest run` to ensure test suite execution passes.
