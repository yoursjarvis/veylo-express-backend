# Project: Express Backend Refactoring (Modular Monolith & Soft Links)

## Architecture
- **Modular Monolith**: Core domain (`User`, `Organization`, `Member`, `UserOrganization`) is decoupled from PM domain (`PMProject`, `PMTask`, `ProjectDoc`, `WorkLog`, `Portfolio`, `Comment`, `Epic`, `PMSprint`).
- **Soft Links**: PM domain models link to Core domain via scalar UUID properties (`organizationId`, `userId`, `creatorId`, `assigneeId`, `reporterId`, `ownerId`, `createdBy`, `updatedBy`) without direct Prisma DB relational foreign keys or Prisma `include`/`select` joins.
- **In-Memory Stitching**: Data stitching is performed at the service layer using a dedicated `stitchingService` (`src/modules/core/services/stitching.service.ts`) with zero-N+1 batching.
- **Purged Workspace Model**: `Workspace` and `WorkspaceMember` abstractions are completely removed. Security middleware (`project-access`, `rbac`), routes, controllers, services, seeds, and tests rely directly on `Organization` and `Member`.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Syntactic & Rename Error Fixes | Resolve TS1117 (duplicate literal keys), TS2300 (duplicate interface props), TS2451 (duplicate block variables) across 29 files | M1 | survey |
| 2 | Model Access Discrepancy Fixes | Fix Prisma model access mismatches (`prisma.project` -> `prisma.pMProject`) across 7 files | M1 | survey |
| 3 | Workspace & WorkspaceMember Purge | Remove Workspace references in middlewares, routes, controllers, services, repositories, validators, seed scripts, and tests | M2 | survey |
| 4 | Soft Links In-Memory Stitching | Implement `stitchingService`, remove Prisma relational `include` queries across repositories/services, and stitch User/Organization data in memory | M3 | survey |
| 5 | Type Mismatches & Signature Cleanup | Fix remaining TypeScript errors (Cat 4, Cat 5, Cat 6), test mocks, route signatures, and ensure `npx tsc --noEmit` reaches 0 errors | M4 | survey |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | M1: Syntactic & Model Access Fixes | Resolve TS1117, TS2300, TS2451 duplicates & Prisma `pMProject` model name access | none | DONE |
| 2 | M2: Workspace & WorkspaceMember Purge | Purge Workspace logic from middlewares, routes, controllers, services, seeds, and tests | M1 | IN_PROGRESS |
| 3 | M3: Soft Links & Data Stitching | Create `stitchingService` and refactor cross-domain queries in PM tasks, projects, docs, worklogs, portfolios, and seeds | M1 | PLANNED |
| 4 | M4: Final Type Cleanup & Verification | Fix remaining TS errors, run test suite & final verification (`npx tsc --noEmit` = 0) | M2, M3 | PLANNED |

## Interface Contracts
### PM Domain Services ↔ Core Stitching Service
- `stitchingService.getUserMap(userIds: string[]): Promise<Map<string, UserSummary>>`
- `stitchingService.stitchTasks(tasks: PMTask[]): Promise<StitchedPMTask[]>`
- `stitchingService.stitchProjectDoc(doc: ProjectDoc): Promise<StitchedProjectDoc>`
- `stitchingService.stitchWorkLogs(logs: WorkLog[]): Promise<StitchedWorkLog[]>`
- `stitchingService.stitchPortfolios(portfolios: Portfolio[]): Promise<StitchedPortfolio[]>`

## Code Layout
- Core Services: `src/modules/core/services/`
- Core Middleware: `src/core/middleware/`
- PM Repositories: `src/modules/pm/repositories/`
- PM Services: `src/modules/pm/services/`
- PM Controllers: `src/modules/pm/controllers/`
- Routes: `src/routes/v1/`
- Seed Scripts: `src/scripts/`
