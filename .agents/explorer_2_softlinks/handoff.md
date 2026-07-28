# Handoff Report — Soft Links & Cross-Domain Data Stitching

## 1. Observation

- **Prisma Schema Inspection (`prisma/schema.prisma`)**:
  - Direct foreign key `@relation` attributes linking PM domain models to Core models (`User`, `Organization`) have been removed.
  - Core models: `User` (lines 15-63), `Organization` (lines 129-166), `UserOrganization` (lines 168-187), `Member` (lines 285-297).
  - PM domain models with soft links:
    - `PMProject` (lines 382-419): `organizationId` (UUID), `ownerId` (UUID). No `organization` or `owner` `@relation`.
    - `ProjectMember` (lines 421-434): `organizationId` (UUID), `userId` (UUID). No `organization` or `user` `@relation`.
    - `PMTask` (lines 486-540): `organizationId`, `creatorId`, `assigneeId`, `reporterId` (all UUIDs). No `organization`, `creator`, `assignee`, or `reporter` `@relation`.
    - `Comment` (lines 605-626): `organizationId`, `userId` (UUIDs). No `user` `@relation`.
    - `TaskActivity` (lines 643-659): `organizationId`, `userId` (UUIDs). No `user` `@relation`.
    - `WorkLog` (lines 921-938): `organizationId`, `userId` (UUIDs). No `user` `@relation`.
    - `ProjectDoc` (lines 1047-1081): `organizationId`, `createdBy`, `updatedBy` (UUIDs). No `creator` or `updater` `@relation`.
    - `Portfolio` (lines 1015-1029): `organizationId`, `ownerId` (UUIDs). No `owner` `@relation`.
- **Compiler Error Analysis (`npx tsc --noEmit`)**:
  - Produced 262 errors across 49 files.
  - Main categories of failures:
    1. Invalid Prisma Client `include`/`select` queries referencing removed relations (`assignee`, `reporter`, `creator`, `owner`, `updater`, `user`) in:
       - `src/modules/pm/repositories/task.repository.ts` (lines 17, 20, 23, 35, 56, 71, 84, 130, 152, 172, 228)
       - `src/modules/pm/repositories/project.repository.ts` (lines 187, 311, 338, 373)
       - `src/modules/pm/repositories/doc.repository.ts` (lines 38, 49, 52, 57, 70, 101, 142, 175, 194, 242, 270, 281, 300, 324, 329, 334, 358, 369, 400, 404, 409, 443, 454, 487)
       - `src/modules/pm/repositories/epic.repository.ts` (line 44)
       - `src/modules/pm/repositories/sprint.repository.ts` (line 43)
       - `src/modules/pm/repositories/task-extras.repository.ts` (lines 152, 194, 279)
       - `src/modules/pm/services/worklog.service.ts` (lines 39, 59, 85, 130)
       - `src/modules/pm/services/portfolio.service.ts` (lines 23, 35, 120, 133)
       - `src/modules/pm/controllers/kpi.controller.ts` (line 191)
       - `src/scripts/seed-docs.ts` (line 182)
    2. Purged `Workspace` / `WorkspaceMember` model calls:
       - `src/core/middleware/project-access.middleware.ts:23`, `src/core/middleware/rbac.middleware.ts:9`, `src/modules/pm/repositories/task.repository.ts:299`, `src/modules/pm/repositories/project.repository.ts:17,386`, `src/scripts/seed-templates.ts:237`, `src/scripts/seed-test-data.ts:254,260,277`.
    3. Duplicate `organizationId` keys (`TS1117`) across 7 route files (`doc.routes.ts`, `objective.routes.ts`, `org.routes.ts`, `portfolio.routes.ts`, `project.routes.ts`, `rbac.routes.ts`, `task.routes.ts`) and seed files.

---

## 2. Logic Chain

1. **Schema Change -> Prisma Type Mismatch**:
   When foreign key constraints and `@relation` annotations were removed from domain models in `prisma/schema.prisma`, Prisma regenerated client types that omit `user`, `assignee`, `reporter`, `creator`, `owner`, and `updater` from model `include` and `select` types.
2. **Impact on Database Layer**:
   Any repository or service attempting `include: { assignee: true }` or `include: { user: true }` fails at compile time because the property no longer exists in Prisma's type definitions.
3. **Requirement for In-Memory Stitching**:
   Because backend endpoints still need to return user objects (`id`, `name`, `email`, `image`) for UI rendering, the backend must fetch domain records first, collect soft-link UUIDs (`userId`, `creatorId`, `assigneeId`, etc.), query core `User` records in batch, and stitch them in memory.
4. **Architectural Solution**:
   A centralized `stitchingService` in `src/modules/core/services/stitching.service.ts` will provide batching helpers (`getUserMap`, `stitchTasks`, `stitchProjectMembers`, `stitchProjectDoc`, `stitchWorkLogs`, `stitchPortfolios`) to ensure clean separation of concerns and prevent N+1 queries.

---

## 3. Caveats

- **Read-Only Scope**: As an explorer agent, no changes were made to application source files. The proposal and analysis have been written to `analysis.md` and `handoff.md`.
- **Non-PM Domains**: The current investigation focused on PM domain models (`PMTask`, `PMProject`, `ProjectDoc`, `WorkLog`, `Portfolio`, `Comment`, `Epic`, `PMSprint`). HRMS and Hiring domain models (if enabled in future) will follow identical soft-link stitching patterns.

---

## 4. Conclusion

- Cross-domain direct joins have been completely removed at the database layer to achieve Modular Monolith isolation.
- Cross-domain queries across `PMTask`, `PMProject`, `ProjectDoc`, `WorkLog`, `Portfolio`, and `KpiLedgerEntry` must be refactored to remove Prisma relational `include` clauses and use in-memory data stitching via a dedicated `stitchingService`.
- Full analysis report and complete helper utility implementations are documented in `/home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/explorer_2_softlinks/analysis.md`.

---

## 5. Verification Method

1. **Review Analysis**: Inspect `analysis.md` at `/home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/explorer_2_softlinks/analysis.md`.
2. **Verify TS Errors Baseline**: Run `npx tsc --noEmit` from project root to view current compilation errors.
3. **Verify Post-Implementation**: After the implementer applies `stitching.service.ts` and updates repositories/services, running `npx tsc --noEmit` should complete with 0 errors.

