# Milestone 1 (M1) Analysis Report: Syntactic Duplicate Errors & Prisma Model Access Discrepancies

**Project**: `veylo-express-backend`  
**Agent**: `m1_explorer_1`  
**Milestone**: M1 (Syntactic & Model Access Fixes)  
**Target Error Categories**: 
- **Category 1**: Mechanical Bulk Find-and-Replace Duplicates (TS1117, TS2300, TS2451)
- **Category 2B**: Prisma Model Access Discrepancies (TS2551, TS2339 model name access)

---

## Executive Summary

Following the database schema refactoring to a **Modular Monolith architecture with Soft Links** and the complete removal of `Workspace`/`WorkspaceMember` abstractions, `npx tsc --noEmit` identified 262 compilation errors across 49 files.

Milestone 1 focuses specifically on **Category 1** (135 errors across 29 files) and **Category 2B** (6 errors across 2 files). Resolving these mechanical duplicate errors and invalid Prisma model property accesses will eliminate **~141 compilation errors** (~53.8% of all project errors), providing a clean baseline for subsequent milestones (M2: Workspace Purge, M3: Soft Link In-Memory Stitching, M4: Final Cleanup).

This document provides a complete, line-by-line instruction plan for the Worker agent (`m1_worker_1`) to execute all fixes in Milestone 1 safely and deterministically.

---

## Error Taxonomy & Root Cause Analysis

### 1. Category 1: Mechanical Bulk Find-and-Replace Duplicates (135 Errors)

During automated refactoring from `workspaceId` to `organizationId`, string substitution produced three types of syntax duplicate errors:

#### 1A. Duplicate Object Literal Properties (`TS1117`) — 67 Errors across 26 Files
- **Root Cause**: Object literals written as `{ organizationId: activeOrgId, workspaceId }` were transformed into `{ organizationId: activeOrgId, organizationId }` or `{ organizationId: activeOrgId, organizationId: project.organizationId }`. Strict TypeScript mode prohibits duplicate keys in object literals.
- **Fix Rule**: Remove the redundant `organizationId` property, keeping the single key pointing to the target organization ID.

#### 1B. Duplicate Interface / Type Declarations (`TS2300` / `TS2687` / `TS2717`) — 50 Errors across 8 Files
- **Root Cause**: Interfaces containing both `organizationId: string;` and `workspaceId: string;` became `organizationId: string; organizationId: string;` after replacement.
- **Fix Rule**: Remove the duplicate property definition from the interface/type alias.

#### 1C. Block-Scoped Variable Redeclarations (`TS2451`) — 18 Errors across 3 Files
- **Root Cause**: Destructuring or `const`/`let` statements containing both `organizationId` and `workspaceId` were replaced with `const { organizationId, organizationId } = ...` or `let organizationId = ...; let organizationId = ...;`.
- **Fix Rule**: Remove the duplicate identifier from the variable declaration or destructuring block.

---

### 2. Category 2B: Prisma Client Model Access Discrepancies (6 Errors across 2 Files)

- **Root Cause**: The Prisma schema defines models `PMProject` and `PMTask`. Legacy code attempted to query `prisma.project` or `prisma.task` (or `tx.project` / `prismaClient.project` / `prismaClient.task`), which do not exist on the generated PrismaClient instance.
- **Fix Rule**: Update model accesses to match schema naming:
  - `prisma.project` -> `prisma.pMProject`
  - `prisma.task` -> `prisma.pMTask`
  - `tx.project` -> `tx.pMProject`
  - `prismaClient.project` -> `prismaClient.pMProject`
  - `prismaClient.task` -> `prismaClient.pMTask`

---

## Detailed File-by-File Fix Matrix & Instructions for Worker

Below is the exhaustive, line-by-line guide for fixing all Cat-1 and Cat-2B errors across all affected files.

### 1. `src/lib/prisma-extensions/audit-log.extension.ts` (Cat 1A, 1B, 1C, 2B)

- **Line 71 (TS2451)**: `const { organizationId, organizationId } = resolvedContext;`
  - **Fix**: Change to `const { organizationId } = resolvedContext;`
- **Lines 95-96 (TS1117)**:
  ```typescript
  organizationId: organizationId || null,
  organizationId,
  ```
  - **Fix**: Replace with single property: `organizationId: organizationId || null,`
- **Line 143 (TS2300)**: `Promise<{ organizationId?: string; organizationId: string } | null>`
  - **Fix**: Change return type to `Promise<{ organizationId: string } | null>`
- **Lines 148-153 (TS2451)**:
  ```typescript
  let organizationId = ...;
  let organizationId: string | null = ...;
  ```
  - **Fix**: Keep single `let organizationId = ...;` variable declaration.
- **Line 162 (TS2551 - Cat 2B)**: `const project = await prismaClient.project.findUnique({`
  - **Fix**: Change `prismaClient.project` to `prismaClient.pMProject`
- **Line 164 (TS1117)**: `select: { organizationId: true, organizationId: true },`
  - **Fix**: Change to `select: { organizationId: true },`
- **Lines 167-168 (TS2451)**: duplicate assignments `if (!organizationId) organizationId = project.organizationId;`
  - **Fix**: Remove redundant second `if` line.
- **Line 178 (TS2339 - Cat 2B)**: `const task = await prismaClient.task.findUnique({`
  - **Fix**: Change `prismaClient.task` to `prismaClient.pMTask`
- **Line 184 (TS2551 - Cat 2B)**: `const project = await prismaClient.project.findUnique({`
  - **Fix**: Change `prismaClient.project` to `prismaClient.pMProject`
- **Line 204 (TS2551 - Cat 2B)**: `const project = await prismaClient.project.findUnique({`
  - **Fix**: Change `prismaClient.project` to `prismaClient.pMProject`
- **Line 206 (TS1117)**: `select: { organizationId: true, organizationId: true },`
  - **Fix**: Change to `select: { organizationId: true },`
- **Line 232 (TS2551 - Cat 2B)**: `const project = await prismaClient.project.findUnique({`
  - **Fix**: Change `prismaClient.project` to `prismaClient.pMProject`
- **Line 235 (TS1117)**: `select: { organizationId: true, organizationId: true },`
  - **Fix**: Change to `select: { organizationId: true },`
- **Line 271 (TS1117)**: `return { organizationId: organizationId ?? undefined, organizationId };`
  - **Fix**: Change to `return { organizationId: organizationId ?? "" };`

---

### 2. `src/modules/admin/repositories/rbac.repository.ts` (Cat 2B)

- **Line 727 (TS2551 - Cat 2B)**:
  ```typescript
  const project = await tx.project.findUnique({
    where: { id: data.scopeId },
    select: { organizationId: true },
  });
  ```
  - **Fix**: Change `tx.project.findUnique` to `tx.pMProject.findUnique`.

---

### 3. `src/core/middleware/project-access.middleware.ts` (Cat 1A, 1B)

- **Lines 23-24 (TS2300)**:
  ```typescript
  organizationId: string | null;
  organizationId: string;
  ```
  - **Fix**: Delete line 23 duplicate declaration.
- **Line 74 (TS1117)**: `organizationId: activeOrgId, organizationId,`
  - **Fix**: Remove line 74 `organizationId,`.
- **Line 104 (TS1117)**: `organizationId: activeOrgId, organizationId: project.organizationId,`
  - **Fix**: Keep single property `organizationId: project.organizationId,`.
- **Line 135 (TS1117)**: `organizationId: activeOrgId, organizationId: project.organizationId,`
  - **Fix**: Keep single property `organizationId: project.organizationId,`.

---

### 4. `src/core/middleware/rbac.middleware.ts` (Cat 1A, 1B)

- **Lines 9-10 & 15-16 (TS2300)**: Duplicate `organizationId?: string | unknown;` in `ContextExtractor` return type.
  - **Fix**: Delete duplicate property in both synchronous and asynchronous return type declarations.
- **Line 43 (TS1117)**: `organizationId: (userContext.organizationId || activeOrganizationId) as string | undefined, organizationId: userContext.organizationId as string | undefined,`
  - **Fix**: Remove duplicate line 43.
- **Line 107 (TS1117)**: `organizationId: activeOrganizationId, ... organizationId: organizationIdMatch ? organizationIdMatch[1] : undefined,`
  - **Fix**: Combine into single property `organizationId: activeOrganizationId || (organizationIdMatch ? organizationIdMatch[1] : undefined),`.

---

### 5. `src/core/queues/audit-log.queue.ts` (Cat 1B)

- **Lines 11-12 (TS2300)**:
  ```typescript
  organizationId?: string;
  organizationId: string;
  ```
  - **Fix**: Delete line 11 duplicate optional property declaration.

---

### 6. `src/core/validators/checklist-template.validator.ts` (Cat 1A)

- **Lines 9-10 (TS1117)**:
  ```typescript
  organizationId: z.string().uuid("Invalid workspace ID"),
  organizationId: z.string().uuid("Invalid organization ID"),
  ```
  - **Fix**: Delete line 9 duplicate property declaration.

---

### 7. `src/modules/admin/controllers/rbac.controller.ts` (Cat 1A, 1B, 1C)

- **Line 18 (TS2300)**: Return type `Promise<{ organizationId: string; organizationId: string }>`
  - **Fix**: Change to `Promise<{ organizationId: string }>`
- **Line 24 (TS1117)**: `return { organizationId: scopeId, organizationId: ws?.organizationId || "" };`
  - **Fix**: `return { organizationId: ws?.organizationId || scopeId };`
- **Line 28 (TS1117)**: `select: { organizationId: true, organizationId: true }`
  - **Fix**: `select: { organizationId: true }`
- **Line 39 (TS1117)**: `return { organizationId: firstWorkspace?.id || "", organizationId: scopeId };`
  - **Fix**: `return { organizationId: scopeId };`
- **Line 60 (TS2451)**: `const { organizationId, organizationId, projectId, taskId } = req.query;`
  - **Fix**: Change to `const { organizationId, projectId, taskId } = req.query;`
- **Lines 63-64 (TS1117)**: Duplicate `if (organizationId) context.organizationId = organizationId as string;`
  - **Fix**: Keep single check.
- **Line 137 (TS2451)**: `const { organizationId, organizationId } = await resolveScopeContext(...);`
  - **Fix**: `const { organizationId } = await resolveScopeContext(...);`
- **Line 145 (TS1117)**: `organizationId, organizationId,` -> `organizationId,`
- **Line 203 (TS1117)**: `organizationId, organizationId: validatedData.organizationId,` -> `organizationId: validatedData.organizationId,`
- **Line 257 (TS2451)**: `const { organizationId, organizationId } = await resolveScopeContext(...);`
  - **Fix**: `const { organizationId } = await resolveScopeContext(...);`
- **Line 265 (TS1117)**: `organizationId, organizationId,` -> `organizationId,`
- **Line 316 (TS2451)**: `const { organizationId, organizationId } = await resolveScopeContext(...);`
  - **Fix**: `const { organizationId } = await resolveScopeContext(...);`
- **Line 324 (TS1117)**: `organizationId, organizationId,` -> `organizationId,`
- **Line 372 (TS2451)**: `const { organizationId, organizationId } = await resolveScopeContext(...);`
  - **Fix**: `const { organizationId } = await resolveScopeContext(...);`
- **Line 391 (TS1117)**: `organizationId, organizationId,` -> `organizationId,`
- **Line 442 (TS2451)**: `const { organizationId, organizationId } = await resolveScopeContext(...);`
  - **Fix**: `const { organizationId } = await resolveScopeContext(...);`
- **Line 461 (TS1117)**: `organizationId, organizationId,` -> `organizationId,`

---

### 8. `src/modules/admin/services/audit-log.service.ts` (Cat 1A, 1B, 1C)

- **Lines 20-21 (TS2300)**: `AuditLogWritePayload` interface duplicate `organizationId`. Delete line 20.
- **Lines 38-39 (TS2300)**: `log` function params duplicate `organizationId`. Delete line 38.
- **Line 61 (TS1117)**: Object literal duplicate `organizationId`. Delete line 60 `organizationId: data.organizationId ?? null,`.
- **Lines 86 & 151 (TS2300)**: `context: string | { organizationId?: string; organizationId?: string }` -> `context: string | { organizationId?: string }`
- **Lines 199-200 (TS2300)**: `queueExport` params duplicate `organizationId`. Delete line 199.
- **Line 209 (TS1117)**: Object literal duplicate `organizationId`. Keep single `organizationId`.
- **Line 237 (TS1117)**: `processWriteJob` create payload duplicate `organizationId`. Delete line 236.
- **Lines 255-256 (TS2300)**: `processExportJob` param duplicate `organizationId`. Delete line 255.
- **Line 260 (TS2451)**: `const { organizationId, organizationId, userId, filters } = jobData;` -> `const { organizationId, userId, filters } = jobData;`
- **Line 264 (TS1117)**: `{ organizationId, organizationId }` -> `{ organizationId }`

---

### 9. `src/modules/admin/services/rbac.service.ts` (Cat 1A, 1B)

- **Lines 277-278 (TS2300)**: `authorize` context duplicate `organizationId`. Remove line 277.
- **Lines 333-334 (TS2300)**: `getPermissionsForContext` context duplicate `organizationId`. Remove line 333.
- **Lines 390-391 (TS2300)**: `resolveContextAndCreator` context duplicate `organizationId`. Remove line 390.
- **Line 417 (TS1117)**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`

---

### 10. `src/modules/core/services/media.service.ts` (Cat 1A)

- **Line 85 (TS1117)**: `organizationId: activeOrgId, organizationId,` -> keep `organizationId: activeOrgId,`
- **Line 131 (TS1117)**: `organizationId: activeOrgId, organizationId: project.organizationId,` -> keep `organizationId: project.organizationId,`

---

### 11. `src/modules/pm/controllers/checklist-template.controller.ts` (Cat 1A)

- **Line 37 (TS1117)**: `organizationId: workspace.organizationId, organizationId,` -> keep `organizationId: workspace.organizationId,`

---

### 12. `src/modules/pm/controllers/kpi.controller.ts` (Cat 1A)

- **Line 302 (TS1117)**: `organizationId, organizationId: workspace.organizationId,` -> keep `organizationId: workspace.organizationId,`

---

### 13. `src/modules/pm/controllers/objective.controller.ts` (Cat 1A)

- **Line 44 (TS1117)**: `organizationId: workspace.organizationId, organizationId,` -> keep `organizationId: workspace.organizationId,`
- **Line 62 (TS1117)**: `organizationId: workspace.organizationId, organizationId,` -> keep `organizationId: workspace.organizationId,`
- **Line 98 (TS1117)**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 142 (TS1117)**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 185 (TS1117)**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 228 (TS1117)**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`
- **Line 271 (TS1117)**: `select: { organizationId: true, organizationId: true }` -> `select: { organizationId: true }`

---

### 14. `src/modules/pm/controllers/portfolio.controller.ts` (Cat 1A)

- **Line 22 (TS1117)**: `organizationId: activeOrgId, organizationId,` -> keep `organizationId: activeOrgId,`
- **Line 57 (TS1117)**: `organizationId: activeOrgId, organizationId: portfolio.organizationId,` -> keep `organizationId: portfolio.organizationId,`
- **Line 75 (TS1117)**: `organizationId: activeOrgId, organizationId,` -> keep `organizationId: activeOrgId,`
- **Line 110 (TS1117)**: `organizationId: activeOrgId, organizationId: portfolio.organizationId,` -> keep `organizationId: portfolio.organizationId,`
- **Line 143 (TS1117)**: `organizationId: activeOrgId, organizationId: portfolio.organizationId,` -> keep `organizationId: portfolio.organizationId,`
- **Line 171 (TS1117)**: `organizationId: activeOrgId, organizationId: portfolio.organizationId,` -> keep `organizationId: portfolio.organizationId,`
- **Line 202 (TS1117)**: `organizationId: activeOrgId, organizationId: portfolio.organizationId,` -> keep `organizationId: portfolio.organizationId,`

---

### 15. `src/modules/pm/controllers/project.controller.ts` (Cat 1A)

- **Line 46 (TS1117)**: `organizationId, organizationId: activeOrgId,` -> keep `organizationId: activeOrgId,`
- **Line 193 (TS1117)**: `organizationId: ctx.activeOrgId, organizationId: ctx.project.organizationId,` -> keep `organizationId: ctx.project.organizationId,`
- **Line 360 (TS1117)**: `organizationId: activeOrgId, organizationId: project.organizationId,` -> keep `organizationId: project.organizationId,`

---

### 16. `src/modules/pm/services/portfolio.service.ts` (Cat 1A)

- **Line 220 (TS1117)**: Delete duplicate line 220 `organizationId,`.

---

### 17. `src/modules/pm/services/project.service.ts` (Cat 1A, 1B, 1C)

- **Line 136 (TS2451)**: `const organizationId = workspace?.organizationId ?? activeOrgId;` -> rename variable to `const resolvedOrgId = workspace?.organizationId ?? activeOrgId;`
- **Lines 161-162 (TS1117)**: `organizationId, organizationId,` -> change to `organizationId: resolvedOrgId,`

---

### 18. `src/modules/pm/services/task-extras.service.ts` (Cat 1A)

- **Line 238 (TS1117)**: `organizationId: activeOrgId, organizationId: project?.organizationId,` -> keep `organizationId: project?.organizationId || activeOrgId,`

---

### 19. `src/modules/pm/services/task.service.ts` (Cat 1A)

- **Line 205 (TS1117)**: `organizationId: project.workspace.id, organizationId,` -> keep `organizationId: organizationId || project.workspace.id,`

---

### 20-26. Route Files in `src/routes/v1/` (Cat 1A)

In each of the following 7 route files, `extractContext` contains duplicate `organizationId` keys:
- `src/routes/v1/doc.routes.ts` (line 17)
- `src/routes/v1/objective.routes.ts` (line 17)
- `src/routes/v1/org.routes.ts` (line 20)
- `src/routes/v1/portfolio.routes.ts` (line 17)
- `src/routes/v1/project.routes.ts` (line 19)
- `src/routes/v1/rbac.routes.ts` (line 16)
- `src/routes/v1/task.routes.ts` (line 28)

**Fix for all 7 route files**: In `extractContext`, remove line `organizationId: req.params.organizationId,` and keep `organizationId: req.params.organizationId || req.params.id,`.

---

### 27. `src/scripts/seed-templates.ts` (Cat 1A)

- **Line 257 (TS1117)**: `organizationId: ws.id, organizationId: ws.organizationId,` -> keep `organizationId: ws.organizationId,`

---

### 28. `src/scripts/seed-test-data.ts` (Cat 1A)

- **Lines 280 & 282 (TS1117)**: `organizationId: workspace.id, organizationId: orgId,` -> keep `organizationId: orgId,`
- **Lines 287 & 289 (TS1117)**: `organizationId: workspace.id, organizationId: orgId,` -> keep `organizationId: orgId,`
- **Lines 320 & 321 (TS1117)**: `organizationId: workspace.id, organizationId: orgId,` -> keep `organizationId: orgId,`

---

## Execution Phasing Plan for Worker (`m1_worker_1`)

1. **Phase 1: Cat-2B Prisma Model Property Access Fixes**
   - Update `src/lib/prisma-extensions/audit-log.extension.ts` (`prismaClient.project` -> `prismaClient.pMProject`, `prismaClient.task` -> `prismaClient.pMTask`).
   - Update `src/modules/admin/repositories/rbac.repository.ts` (`tx.project` -> `tx.pMProject`).

2. **Phase 2: Cat-1B Interface & Type Declarations Cleanup (TS2300)**
   - Fix duplicate interface properties in `project-access.middleware.ts`, `rbac.middleware.ts`, `audit-log.queue.ts`, `audit-log.service.ts`, `rbac.service.ts`, `rbac.controller.ts`, `audit-log.extension.ts`.

3. **Phase 3: Cat-1C Variable Redeclarations Cleanup (TS2451)**
   - Fix destructuring and block variable redeclarations in `audit-log.extension.ts`, `rbac.controller.ts`, `audit-log.service.ts`, `project.service.ts`.

4. **Phase 4: Cat-1A Object Literal Property Cleanup (TS1117)**
   - Fix duplicate keys in object literals across middlewares, services, controllers, route extractors, and seed scripts.

5. **Phase 5: Verification**
   - Execute `npx tsc --noEmit` and confirm zero Cat-1 and Cat-2B errors remain (~141 errors resolved).

---

## Verification Method

1. Run `npx tsc --noEmit` from the repository root:
   ```bash
   npx tsc --noEmit
   ```
2. Verify that none of the remaining compiler errors have codes `TS1117`, `TS2300`, `TS2451`, or `TS2551`/`TS2339` referencing `prisma.project`/`prisma.task`.
