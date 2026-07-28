# Handoff Report — Workspace & WorkspaceMember Purge Exploration

## 1. Observation

Direct file searches and inspection across `/home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend` confirmed:
1. `prisma/schema.prisma` has **0 occurrences** of `Workspace` or `WorkspaceMember`. The Prisma models and tables were completely purged from the schema.
2. A total of **38 source and script files** in `src/` contain active code referencing `Workspace`, `WorkspaceMember`, `workspaceId`, or raw SQL queries to `workspaces` and `workspace_members`.
   - **Security / Middleware**: `src/core/middleware/project-access.middleware.ts` (lines 31, 64), `src/core/middleware/rbac.middleware.ts` (lines 88, 107, 148).
   - **Routes**: `src/routes/v1/index.ts` (lines 17, 28), `src/routes/v1/project.routes.ts` (lines 6, 24, 29, 40), `src/routes/v1/objective.routes.ts` (line 21), `src/routes/v1/portfolio.routes.ts` (line 21), `src/routes/v1/media.routes.ts` (line 24). Note: `src/routes/v1/workspace.routes.ts` and `src/modules/admin/controllers/workspace.controller.ts` do not exist on disk, causing broken imports in `src/routes/v1/index.ts` and `src/routes/v1/project.routes.ts`.
   - **Controllers**: `src/modules/pm/controllers/kpi.controller.ts` (lines 49, 84, 136, 237, 294), `checklist-template.controller.ts` (line 23), `objective.controller.ts` (line 30), `project.controller.ts` (line 7), `src/modules/admin/controllers/rbac.controller.ts` (lines 19, 35), `src/modules/core/controllers/media.controller.ts` (line 55), `search.controller.ts` (line 27).
   - **Services & Repositories**: `src/modules/admin/services/rbac.service.ts` (lines 188, 397, 427, 452), `src/modules/admin/repositories/rbac.repository.ts` (lines 9-16), `org.repository.ts` (lines 43, 87), `org.service.ts` (lines 11, 44), `src/modules/core/services/search.service.ts` (raw SQL `FROM workspaces w JOIN workspace_members wm`), `media.service.ts` (line 71), `media.repository.ts` (line 20), `src/modules/pm/repositories/project.repository.ts` (line 16), `task.repository.ts` (line 297), `objective.repository.ts` (line 4), `task-extras.repository.ts` (line 206), `src/modules/pm/services/project.service.ts` (line 135), `objective.service.ts` (line 6), `task.service.ts` (lines 188, 197, 260, 774).
   - **Extensions & Validators**: `src/lib/prisma-extensions/audit-log.extension.ts` (lines 17, 244), `src/core/validators/rbac.validator.ts` (line 22), `org.validator.ts` (line 14), `checklist-template.validator.ts` (line 9).
   - **Seeds**: `src/scripts/seed-test-data.ts` (lines 254, 260, 277), `seed-templates.ts` (line 237).
3. A total of **35 test files** under `tests/` contain legacy `workspace` mocks or tests for deleted workspace modules (`tests/unit/workspace.repository.test.ts`, `tests/unit/workspace.service.test.ts`, `tests/integration/workspace.routes.test.ts`).

## 2. Logic Chain

1. **Observation**: `prisma/schema.prisma` has no `Workspace` or `WorkspaceMember` models, yet `src/` and `tests/` contain ~38 code files and 35 test files querying `prisma.workspace` and `prisma.workspaceMember`.
2. **Logic Step**: Calls to `prisma.workspace` or `prisma.workspaceMember` produce TypeScript compiler errors (`Property 'workspace' does not exist on type 'PrismaClient'`) and runtime errors during database execution.
3. **Observation**: Routes under `src/routes/v1/` use `/workspaces/:organizationId/...` and `src/routes/v1/index.ts` imports missing `workspace.routes.ts`.
4. **Logic Step**: Purging workspace logic requires removing broken imports (`workspace.routes.ts`, `workspace.controller.ts`), changing API route patterns from `/workspaces/:organizationId/...` to `/organizations/:organizationId/...`, and updating RBAC context resolution to map projects and permissions directly to `Organization` and `Member`.
5. **Observation**: Security middleware `verifyWorkspaceAdmin` and RBAC service `rbacService.authorize` check `"workspace:update"` or `"WORKSPACE"` scope.
6. **Logic Step**: Replacing workspace RBAC checks with organization-level RBAC (`"organization:update"` / `ORGANIZATION` scope) guarantees security integrity without breaking authorization.

## 3. Caveats

- **External API Compatibility**: API clients calling legacy `/workspaces/:organizationId/...` endpoints must be updated or aliased to `/organizations/:organizationId/...`.
- **Database Raw SQL**: `src/modules/core/services/search.service.ts` executes raw PostgreSQL queries using `prisma.$queryRaw`. These must be rewritten without referencing `workspaces` or `workspace_members` tables.

## 4. Conclusion

Purging Workspace and WorkspaceMember logic requires modifications across 38 source/script files and 35 test files. The purge is architecturally straightforward:
1. Update RBAC middleware and services to operate at the Organization level (`Organization` and `Member`).
2. Update API route paths from `/workspaces/:organizationId/...` to `/organizations/:organizationId/...` and remove obsolete workspace imports.
3. Update PM services and repositories to validate membership against `prisma.member` instead of `prisma.workspaceMember`.
4. Remove raw SQL references to `workspaces` table in global search.
5. Remove seed logic creating test workspaces.
6. Delete dead workspace test files and update remaining test mocks.

## 5. Verification Method

To verify the completion of the workspace purge:
1. Run `npx tsc --noEmit` from project root `/home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend` to ensure 0 workspace-related compilation errors remain.
2. Run `grep -rn -i "workspace" src/` to verify no active model queries or broken imports remain in `src/`.
3. Run `npx vitest run` to ensure unit and integration tests execute successfully.
