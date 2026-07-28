# Execution Plan — Express Backend Refactoring

## Objectives
1. Fix all TypeScript compilation errors (`npx tsc --noEmit` returns 0 errors).
2. Refactor cross-domain queries using Soft Links in-memory stitching (Organization, User across PMTask, PMProject, etc.).
3. Purge all Workspace and WorkspaceMember logic from middlewares, routes, seed scripts, and models.

## Workflow Phases
### Phase 0: Survey & Discovery
- Spawn 3 parallel Explorers to investigate:
  1. `explorer_1_ts_errors`: Run `npx tsc --noEmit`, group all ~262 TypeScript errors by file/category/module, and analyze primary root causes.
  2. `explorer_2_cross_domain`: Map all soft links cross-domain query breakages (Prisma relation removal for `Organization` and `User` in PMTask, PMProject, etc.) and identify where memory stitching is required.
  3. `explorer_3_workspace_purge`: Scan codebase for all remaining references to `Workspace` and `WorkspaceMember` across middlewares, seed scripts, routes, and services.

### Phase 1: PROJECT.md & Milestone Architecture
- Synthesize discovery findings into `/home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/PROJECT.md`.
- Decompose work into discrete, non-overlapping milestones.

### Phase 2: Milestone Execution & Quality Gates
- Execute each milestone through the standard iteration loop:
  - Explorer (Fix Strategy) -> Worker (Implementation & test/build check) -> Reviewers (Code quality & contracts) -> Challengers (Verification) -> Forensic Auditor (Integrity check).

### Phase 3: Final Verification & Audit
- Verification: `npx tsc --noEmit` (0 errors), all test suites pass, soft link stitching verified, Workspace logic purged.
- Final Forensic Audit: Clean verdict.
