# Milestone 1 (M1) Technical Analysis Report: Syntactic Duplicates & Model Access Discrepancies

**Agent**: `m1_explorer_2`  
**Target Files**: 28 files with Cat-1 (TS1117, TS2300, TS2451) and Cat-2B (TS2551/TS2339) compilation errors  
**Execution Context**: Milestone 1 of `veylo-express-backend` Modular Monolith Refactoring  

---

## 1. Overview & Objective

Milestone 1 focuses on resolving mechanical compilation errors introduced during bulk search-and-replace refactoring from `workspaceId` to `organizationId` and model renaming (`Project` -> `PMProject`, `Task` -> `PMTask`).

The two targeted error categories are:
1. **Category 1 (Cat-1) - Syntactic Duplicate Errors**:
   - **TS1117**: Duplicate keys in object literals (e.g. `{ organizationId: activeOrgId, organizationId }`).
   - **TS2300 / TS2687 / TS2717**: Duplicate property declarations in interfaces or type aliases.
   - **TS2451**: Duplicate block-scoped variable declarations in destructuring or local scopes.
2. **Category 2B (Cat-2B) - Prisma Model Access Discrepancies**:
   - **TS2551 / TS2339**: Calling `prisma.project` instead of `prisma.pMProject`, or `prisma.task` instead of `prisma.pMTask`.

Below is the exhaustive file-by-file specification of exact line numbers, current problematic code, and concrete drop-in replacements for the Worker agent.

---

## 2. Comprehensive File-by-File Fix Specification

### 2.1 Group A: Core Middleware & Validators

#### 1. `src/core/middleware/project-access.middleware.ts`
- **Error Codes**: TS2300, TS2717, TS1117
- **Locations & Instructions**:
  - **Lines 23-24**: Interface `ProjectAccessContext` has duplicate `organizationId`.
    *Target*:
    ```typescript
        organizationId: string | null;
        organizationId: string;
    ```
    *Replacement*:
    ```typescript
        organizationId: string;
    ```
  - **Line 74**: Duplicate key in `rbacService.authorize` call inside `verifyWorkspaceAdmin`.
    *Target*:
    ```typescript
      const isAllowed = await rbacService.authorize(userId, requiredPermission, {
        organizationId: activeOrgId,
        organizationId,
      });
    ```
    *Replacement*:
    ```typescript
      const isAllowed = await rbacService.authorize(userId, requiredPermission, {
        organizationId: activeOrgId,
      });
    ```
  - **Line 104**: Duplicate key in `rbacService.authorize` call inside `verifyProjectAccess`.
    *Target*:
    ```typescript
      const isAllowed = await rbacService.authorize(userId, requiredPermission, {
        organizationId: activeOrgId,
        organizationId: project.organizationId,
        projectId,
      });
    ```
    *Replacement*:
    ```typescript
      const isAllowed = await rbacService.authorize(userId, requiredPermission, {
        organizationId: activeOrgId,
        projectId,
      });
    ```
  - **Line 135**: Duplicate key in `rbacService.authorize` call inside `verifyProjectAdmin`.
    *Target*:
    ```typescript
      const isAllowed = await rbacService.authorize(userId, requiredPermission, {
        organizationId: activeOrgId,
        organizationId: project.organizationId,
        projectId,
      });
    ```
    *Replacement*:
    ```typescript
      const isAllowed = await rbacService.authorize(userId, requiredPermission, {
        organizationId: activeOrgId,
        projectId,
      });
    ```

#### 2. `src/core/middleware/rbac.middleware.ts`
- **Error Codes**: TS2300, TS1117
- **Locations & Instructions**:
  - **Lines 9-10 & 15-16**: Duplicate properties in `ContextExtractor` type.
    *Target*:
    ```typescript
    type ContextExtractor = (req: Request) =>
      | {
          organizationId?: string | unknown;
          organizationId?: string | unknown;
          projectId?: string | unknown;
          taskId?: string | unknown;
        }
      | Promise<{
          organizationId?: string | unknown;
          organizationId?: string | unknown;
          projectId?: string | unknown;
          taskId?: string | unknown;
        }>;
    ```
    *Replacement*:
    ```typescript
    type ContextExtractor = (req: Request) =>
      | {
          organizationId?: string | unknown;
          projectId?: string | unknown;
          taskId?: string | unknown;
        }
      | Promise<{
          organizationId?: string | unknown;
          projectId?: string | unknown;
          taskId?: string | unknown;
        }>;
    ```
  - **Line 43**: Duplicate property in `context` object inside `requirePermission`.
    *Target*:
    ```typescript
          organizationId: (userContext.organizationId || activeOrganizationId) as
            string | undefined,
          organizationId: userContext.organizationId as string | undefined,
    ```
    *Replacement*:
    ```typescript
          organizationId: (userContext.organizationId || activeOrganizationId) as
            string | undefined,
    ```
  - **Line 107**: Duplicate property in `context` object inside `rbacResolver`.
    *Target*:
    ```typescript
        const context = {
          organizationId: activeOrganizationId,
          projectId: projectIdMatch ? projectIdMatch[1] : undefined,
          taskId: taskIdMatch ? taskIdMatch[1] : undefined,
          organizationId: organizationIdMatch ? organizationIdMatch[1] : undefined,
        };
    ```
    *Replacement*:
    ```typescript
        const context = {
          organizationId: activeOrganizationId,
          projectId: projectIdMatch ? projectIdMatch[1] : undefined,
          taskId: taskIdMatch ? taskIdMatch[1] : undefined,
        };
    ```

#### 3. `src/core/queues/audit-log.queue.ts`
- **Error Codes**: TS2300, TS2687, TS2717
- **Locations & Instructions**:
  - **Lines 11-12**: Duplicate property in `AuditLogQueuePayload`.
    *Target*:
    ```typescript
    export type AuditLogQueuePayload = {
      organizationId?: string;
      organizationId: string;
      userId: string;
      filters: AuditLogFilters;
    };
    ```
    *Replacement*:
    ```typescript
    export type AuditLogQueuePayload = {
      organizationId: string;
      userId: string;
      filters: AuditLogFilters;
    };
    ```

#### 4. `src/core/validators/checklist-template.validator.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 9-10**: Duplicate key in `checklistTemplateCreateSchema`.
    *Target*:
    ```typescript
      organizationId: z.string().uuid("Invalid workspace ID"),
      organizationId: z.string().uuid("Invalid organization ID"),
    ```
    *Replacement*:
    ```typescript
      organizationId: z.string().uuid("Invalid organization ID"),
    ```

---

### 2.2 Group B: Prisma Extensions & Admin Domain

#### 5. `src/lib/prisma-extensions/audit-log.extension.ts`
- **Error Codes**: TS2451, TS1117, TS2300, TS2687, TS2717, TS2551, TS2339
- **Locations & Instructions**:
  - **Line 71**: Duplicate variable in destructuring.
    *Target*: `const { organizationId, organizationId } = resolvedContext;`  
    *Replacement*: `const { organizationId } = resolvedContext;`
  - **Lines 95-96**: Duplicate key in `auditLog.create`.
    *Target*:
    ```typescript
                  organizationId: organizationId || null,
                  organizationId,
    ```
    *Replacement*:
    ```typescript
                  organizationId: organizationId || "",
    ```
  - **Line 143**: Duplicate property in return type signature.
    *Target*: `): Promise<{ organizationId?: string; organizationId: string } | null> {`  
    *Replacement*: `): Promise<{ organizationId: string } | null> {`
  - **Lines 148-153**: Duplicate local variable declarations.
    *Target*:
    ```typescript
      let organizationId =
        (resObj?.organizationId as string) ||
        (argsData?.organizationId as string) ||
        fallbackOrgId;
      let organizationId: string | null =
        (resObj?.organizationId as string | null) || (argsData?.organizationId as string | null) || null;
    ```
    *Replacement*:
    ```typescript
      let organizationId: string | undefined =
        (resObj?.organizationId as string) ||
        (argsData?.organizationId as string) ||
        fallbackOrgId;
    ```
  - **Lines 162-164**: Cat-2B model rename (`prismaClient.project` -> `prismaClient.pMProject`) and Cat-1 duplicate key.
    *Target*:
    ```typescript
        const project = await prismaClient.project.findUnique({
          where: { id: projectId },
          select: { organizationId: true, organizationId: true },
        });
    ```
    *Replacement*:
    ```typescript
        const project = await prismaClient.pMProject.findUnique({
          where: { id: projectId },
          select: { organizationId: true },
        });
    ```
  - **Line 178**: Cat-2B model rename (`prismaClient.task` -> `prismaClient.pMTask`).
    *Target*: `const task = await prismaClient.task.findUnique({`  
    *Replacement*: `const task = await prismaClient.pMTask.findUnique({`
  - **Line 184**: Cat-2B model rename (`prismaClient.project` -> `prismaClient.pMProject`).
    *Target*: `const project = await prismaClient.project.findUnique({`  
    *Replacement*: `const project = await prismaClient.pMProject.findUnique({`
  - **Lines 204-206**: Cat-2B model rename (`prismaClient.project` -> `prismaClient.pMProject`) and Cat-1 duplicate key.
    *Target*:
    ```typescript
          const project = await prismaClient.project.findUnique({
            where: { id: vault.projectId },
            select: { organizationId: true, organizationId: true },
          });
    ```
    *Replacement*:
    ```typescript
          const project = await prismaClient.pMProject.findUnique({
            where: { id: vault.projectId },
            select: { organizationId: true },
          });
    ```
  - **Lines 232-234**: Cat-2B model rename (`prismaClient.project` -> `prismaClient.pMProject`) and Cat-1 duplicate key.
    *Target*:
    ```typescript
            const project = await prismaClient.project.findUnique({
              where: { id: vault.projectId },
              select: { organizationId: true, organizationId: true },
            });
    ```
    *Replacement*:
    ```typescript
            const project = await prismaClient.pMProject.findUnique({
              where: { id: vault.projectId },
              select: { organizationId: true },
            });
    ```
  - **Line 271**: Duplicate property in return object.
    *Target*: `return { organizationId: organizationId ?? undefined, organizationId };`  
    *Replacement*: `return { organizationId: organizationId ?? "" };`

#### 6. `src/modules/admin/controllers/rbac.controller.ts`
- **Error Codes**: TS2300, TS1117, TS2451
- **Locations & Instructions**:
  - **Line 18**: Return type duplicate key.
    *Target*: `): Promise<{ organizationId: string; organizationId: string }> {`  
    *Replacement*: `): Promise<{ organizationId: string }> {`
  - **Line 24**: Object literal duplicate key.
    *Target*: `return { organizationId: scopeId, organizationId: ws?.organizationId || "" };`  
    *Replacement*: `return { organizationId: scopeId };`
  - **Line 28**: Select clause duplicate key.
    *Target*: `select: { organizationId: true, organizationId: true },`  
    *Replacement*: `select: { organizationId: true },`
  - **Line 39**: Object literal duplicate key.
    *Target*: `return { organizationId: firstWorkspace?.id || "", organizationId: scopeId };`  
    *Replacement*: `return { organizationId: scopeId };`
  - **Line 60 & 63-64**: Duplicate destructuring & assignment.
    *Target*:
    ```typescript
        const { organizationId, organizationId, projectId, taskId } = req.query;

        const context: Record<string, string> = {};
        if (organizationId) context.organizationId = organizationId as string;
        if (organizationId) context.organizationId = organizationId as string;
    ```
    *Replacement*:
    ```typescript
        const { organizationId, projectId, taskId } = req.query;

        const context: Record<string, string> = {};
        if (organizationId) context.organizationId = organizationId as string;
    ```
  - **Line 137 & 144-145**: Destructuring & audit log payload duplicate key.
    *Target*:
    ```typescript
        const { organizationId, organizationId } = await resolveScopeContext(
          "ORGANIZATION",
          validatedData.organizationId,
        );

        if (role && organizationId) {
          await auditLogService.log({
            organizationId,
            organizationId,
    ```
    *Replacement*:
    ```typescript
        const { organizationId } = await resolveScopeContext(
          "ORGANIZATION",
          validatedData.organizationId,
        );

        if (role && organizationId) {
          await auditLogService.log({
            organizationId,
    ```
  - **Line 195 & 202-203**: Destructuring & audit log payload duplicate key.
    *Target*:
    ```typescript
        const { organizationId } = await resolveScopeContext(
          "ORGANIZATION",
          validatedData.organizationId,
        );

        if (organizationId) {
          await auditLogService.log({
            organizationId,
            organizationId: validatedData.organizationId,
    ```
    *Replacement*:
    ```typescript
        const { organizationId } = await resolveScopeContext(
          "ORGANIZATION",
          validatedData.organizationId,
        );

        if (organizationId) {
          await auditLogService.log({
            organizationId,
    ```
  - **Line 257 & 264-265**: Destructuring & audit log payload.
    *Target*:
    ```typescript
          const { organizationId, organizationId } = await resolveScopeContext(
            "ORGANIZATION",
            roleRecord.organizationId,
          );

          if (role && organizationId) {
            await auditLogService.log({
              organizationId,
              organizationId,
    ```
    *Replacement*:
    ```typescript
          const { organizationId } = await resolveScopeContext(
            "ORGANIZATION",
            roleRecord.organizationId,
          );

          if (role && organizationId) {
            await auditLogService.log({
              organizationId,
    ```
  - **Line 316 & 323-324**: Destructuring & audit log payload.
    *Target*:
    ```typescript
          const { organizationId, organizationId } = await resolveScopeContext(
            "ORGANIZATION",
            roleRecord.organizationId,
          );

          if (organizationId) {
            await auditLogService.log({
              organizationId,
              organizationId,
    ```
    *Replacement*:
    ```typescript
          const { organizationId } = await resolveScopeContext(
            "ORGANIZATION",
            roleRecord.organizationId,
          );

          if (organizationId) {
            await auditLogService.log({
              organizationId,
    ```
  - **Line 372 & 390-391**: Destructuring & audit log payload.
    *Target*:
    ```typescript
        const { organizationId, organizationId } = await resolveScopeContext(
          validatedData.scopeType,
          validatedData.scopeId,
        );
    ...
        if (organizationId && targetUser) {
          await auditLogService.log({
            organizationId,
            organizationId,
    ```
    *Replacement*:
    ```typescript
        const { organizationId } = await resolveScopeContext(
          validatedData.scopeType,
          validatedData.scopeId,
        );
    ...
        if (organizationId && targetUser) {
          await auditLogService.log({
            organizationId,
    ```
  - **Line 442 & 460-461**: Destructuring & audit log payload.
    *Target*:
    ```typescript
        const { organizationId, organizationId } = await resolveScopeContext(
          validatedData.scopeType,
          validatedData.scopeId,
        );
    ...
        if (organizationId && targetUser) {
          await auditLogService.log({
            organizationId,
            organizationId,
    ```
    *Replacement*:
    ```typescript
        const { organizationId } = await resolveScopeContext(
          validatedData.scopeType,
          validatedData.scopeId,
        );
    ...
        if (organizationId && targetUser) {
          await auditLogService.log({
            organizationId,
    ```

#### 7. `src/modules/admin/repositories/rbac.repository.ts`
- **Error Codes**: TS2551 (Cat-2B Model Rename)
- **Locations & Instructions**:
  - **Line 727**: Model name `tx.project` -> `tx.pMProject`.
    *Target*: `const project = await tx.project.findUnique({`  
    *Replacement*: `const project = await tx.pMProject.findUnique({`

#### 8. `src/modules/admin/services/audit-log.service.ts`
- **Error Codes**: TS2300, TS2687, TS2717, TS1117, TS2451
- **Locations & Instructions**:
  - **Lines 20-21**: `AuditLogWritePayload` interface duplicate key.
    *Target*:
    ```typescript
    export interface AuditLogWritePayload {
      organizationId?: string | null;
      organizationId: string;
    ```
    *Replacement*:
    ```typescript
    export interface AuditLogWritePayload {
      organizationId: string;
    ```
  - **Lines 38-39**: `log` parameter duplicate key.
    *Target*:
    ```typescript
      async log(data: {
        organizationId?: string | null;
        organizationId: string;
    ```
    *Replacement*:
    ```typescript
      async log(data: {
        organizationId: string;
    ```
  - **Lines 60-61**: Payload duplicate key.
    *Target*:
    ```typescript
              organizationId: data.organizationId ?? null,
              organizationId: data.organizationId,
    ```
    *Replacement*:
    ```typescript
              organizationId: data.organizationId,
    ```
  - **Line 86**: Method signature duplicate property in context union type.
    *Target*: `context: string | { organizationId?: string; organizationId?: string },`  
    *Replacement*: `context: string | { organizationId?: string },`
  - **Line 151**: Method signature duplicate property in context union type.
    *Target*: `context: string | { organizationId?: string; organizationId?: string },`  
    *Replacement*: `context: string | { organizationId?: string },`
  - **Lines 199-200**: Method parameters duplicate `organizationId`.
    *Target*:
    ```typescript
      async queueExport(
        organizationId: string | undefined,
        organizationId: string,
        userId: string,
        filters: AuditLogFilters,
      ): Promise<{ success: boolean; jobId: string }> {
    ```
    *Replacement*:
    ```typescript
      async queueExport(
        organizationId: string,
        userId: string,
        filters: AuditLogFilters,
      ): Promise<{ success: boolean; jobId: string }> {
    ```
  - **Line 209**: Queue payload duplicate key.
    *Target*:
    ```typescript
          {
            organizationId,
            organizationId,
            userId,
    ```
    *Replacement*:
    ```typescript
          {
            organizationId,
            userId,
    ```
  - **Lines 236-237**: `processWriteJob` create payload duplicate key.
    *Target*:
    ```typescript
            organizationId: data.organizationId ?? null,
            organizationId: data.organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId: data.organizationId,
    ```
  - **Lines 255-256**: `processExportJob` parameter duplicate key.
    *Target*:
    ```typescript
      async processExportJob(jobData: {
        organizationId?: string;
        organizationId: string;
        userId: string;
    ```
    *Replacement*:
    ```typescript
      async processExportJob(jobData: {
        organizationId: string;
        userId: string;
    ```
  - **Line 260 & 264**: Destructuring & buildWhereClause payload.
    *Target*:
    ```typescript
        const { organizationId, organizationId, userId, filters } = jobData;

        // Fetch all logs matching the query (no limit)
        const where = this.buildWhereClause(
          { organizationId, organizationId },
          filters,
        );
    ```
    *Replacement*:
    ```typescript
        const { organizationId, userId, filters } = jobData;

        // Fetch all logs matching the query (no limit)
        const where = this.buildWhereClause(
          { organizationId },
          filters,
        );
    ```

#### 9. `src/modules/admin/services/rbac.service.ts`
- **Error Codes**: TS2300, TS2717, TS1117
- **Locations & Instructions**:
  - **Lines 277-278**: `authorize` parameter context interface.
    *Target*:
    ```typescript
        context: {
          organizationId?: string;
          organizationId?: string | null;
          projectId?: string;
    ```
    *Replacement*:
    ```typescript
        context: {
          organizationId?: string;
          projectId?: string;
    ```
  - **Lines 333-334**: `getPermissionsForContext` parameter context interface.
    *Target*:
    ```typescript
        context: {
          organizationId?: string;
          organizationId?: string;
          projectId?: string;
    ```
    *Replacement*:
    ```typescript
        context: {
          organizationId?: string;
          projectId?: string;
    ```
  - **Lines 390-391**: `resolveContextAndCreator` parameter context interface.
    *Target*:
    ```typescript
      context: {
        organizationId?: string;
        organizationId?: string | null;
        projectId?: string;
    ```
    *Replacement*:
    ```typescript
      context: {
        organizationId?: string;
        projectId?: string;
    ```
  - **Line 417**: Select clause duplicate key.
    *Target*: `select: { organizationId: true, organizationId: true },`  
    *Replacement*: `select: { organizationId: true },`

---

### 2.3 Group C: Core Domain Services

#### 10. `src/modules/core/services/media.service.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 84-85**: Duplicate key in `rbacService.authorize` call.
    *Target*:
    ```typescript
        organizationId: activeOrgId,
        organizationId,
    ```
    *Replacement*:
    ```typescript
        organizationId: activeOrgId,
    ```
  - **Lines 130-131**: Duplicate key in `rbacService.authorize` call.
    *Target*:
    ```typescript
        organizationId: activeOrgId,
        organizationId: project.organizationId,
    ```
    *Replacement*:
    ```typescript
        organizationId: activeOrgId,
    ```

---

### 2.4 Group D: PM Controllers

#### 11. `src/modules/pm/controllers/checklist-template.controller.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 36-37**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
            organizationId: workspace.organizationId,
            organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId: organizationId,
    ```

#### 12. `src/modules/pm/controllers/kpi.controller.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 301-302**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
                organizationId,
                organizationId: workspace.organizationId,
    ```
    *Replacement*:
    ```typescript
                organizationId,
    ```

#### 13. `src/modules/pm/controllers/objective.controller.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 43-44**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
            organizationId: workspace.organizationId,
            organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId,
    ```
  - **Lines 61-62**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
              organizationId: workspace.organizationId,
              organizationId,
    ```
    *Replacement*:
    ```typescript
              organizationId,
    ```
  - **Line 98**: Select clause duplicate key.
    *Target*: `select: { organizationId: true, organizationId: true },`  
    *Replacement*: `select: { organizationId: true },`
  - **Line 142**: Select clause duplicate key.
    *Target*: `select: { organizationId: true, organizationId: true },`  
    *Replacement*: `select: { organizationId: true },`
  - **Line 185**: Select clause duplicate key.
    *Target*: `select: { organizationId: true, organizationId: true },`  
    *Replacement*: `select: { organizationId: true },`

#### 14. `src/modules/pm/controllers/portfolio.controller.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 21-22**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
          organizationId: activeOrgId,
          organizationId,
    ```
    *Replacement*:
    ```typescript
          organizationId: activeOrgId,
    ```
  - **Lines 56-57**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
          organizationId: activeOrgId,
          organizationId: portfolio.organizationId,
    ```
    *Replacement*:
    ```typescript
          organizationId: activeOrgId,
    ```
  - **Lines 74-75**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
          organizationId: activeOrgId,
          organizationId,
    ```
    *Replacement*:
    ```typescript
          organizationId: activeOrgId,
    ```
  - **Lines 109-110**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
          organizationId: activeOrgId,
          organizationId: portfolio.organizationId,
    ```
    *Replacement*:
    ```typescript
          organizationId: activeOrgId,
    ```
  - **Lines 142-143**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
          organizationId: activeOrgId,
          organizationId: portfolio.organizationId,
    ```
    *Replacement*:
    ```typescript
          organizationId: activeOrgId,
    ```
  - **Lines 170-171**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
          organizationId: activeOrgId,
          organizationId: portfolio.organizationId,
    ```
    *Replacement*:
    ```typescript
          organizationId: activeOrgId,
    ```
  - **Lines 201-202**: Duplicate key in `rbacService.authorize`.
    *Target*:
    ```typescript
            organizationId: activeOrgId,
            organizationId: portfolio.organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId: activeOrgId,
    ```

#### 15. `src/modules/pm/controllers/project.controller.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 45-46**: Audit log payload duplicate key.
    *Target*:
    ```typescript
            organizationId,
            organizationId: activeOrgId,
    ```
    *Replacement*:
    ```typescript
            organizationId: activeOrgId,
    ```
  - **Lines 192-193**: `rbacService.authorize` call duplicate key.
    *Target*:
    ```typescript
              organizationId: ctx.activeOrgId,
              organizationId: ctx.project.organizationId,
    ```
    *Replacement*:
    ```typescript
              organizationId: ctx.activeOrgId,
    ```

---

### 2.5 Group E: PM Repositories & Services

#### 16. `src/modules/pm/services/portfolio.service.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 219-220**: `tx.portfolio.create` payload duplicate key.
    *Target*:
    ```typescript
              organizationId,
              organizationId,
    ```
    *Replacement*:
    ```typescript
              organizationId,
    ```

#### 17. `src/modules/pm/services/project.service.ts`
- **Error Codes**: TS2451, TS2300, TS1117
- **Locations & Instructions**:
  - **Line 136**: Duplicate block-scoped variable redeclaration (`organizationId`).
    *Target*: `const organizationId = workspace?.organizationId ?? activeOrgId;`  
    *Replacement*: `const resolvedOrgId = workspace?.organizationId ?? activeOrgId;`
  - **Lines 161-162**: Duplicate key in `tx.pMProject.create` data payload.
    *Target*:
    ```typescript
            organizationId,
            organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId: resolvedOrgId,
    ```

#### 18. `src/modules/pm/services/task-extras.service.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 237-238**: Duplicate key in `rbacService.authorize` call.
    *Target*:
    ```typescript
            organizationId: activeOrgId,
            organizationId: project?.organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId: activeOrgId,
    ```

#### 19. `src/modules/pm/services/task.service.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 204-205**: Duplicate key in `createTask`.
    *Target*:
    ```typescript
                  organizationId: project.workspace.id,
                  organizationId,
    ```
    *Replacement*:
    ```typescript
                  organizationId,
    ```
  - **Lines 469-470**: Duplicate key in `verifyTaskPermission`.
    *Target*:
    ```typescript
            organizationId: task.organizationId,
            organizationId: project?.organizationId,
    ```
    *Replacement*:
    ```typescript
            organizationId: task.organizationId,
    ```
  - **Lines 805-806**: Duplicate key in `bulkMoveTasks`.
    *Target*:
    ```typescript
                    organizationId: project.workspace.id,
                    organizationId: existingTask.organizationId,
    ```
    *Replacement*:
    ```typescript
                    organizationId: existingTask.organizationId,
    ```
  - **Lines 820-821**: Duplicate key in `bulkUpdateTaskStatus`.
    *Target*:
    ```typescript
                    organizationId: project.workspace.id,
                    organizationId: existingTask.organizationId,
    ```
    *Replacement*:
    ```typescript
                    organizationId: existingTask.organizationId,
    ```
  - **Lines 837-838**: Duplicate key in `bulkAssignTasks`.
    *Target*:
    ```typescript
                    organizationId: project.workspace.id,
                    organizationId: existingTask.organizationId,
    ```
    *Replacement*:
    ```typescript
                    organizationId: existingTask.organizationId,
    ```
  - **Lines 850-851**: Duplicate key in `bulkDeleteTasks`.
    *Target*:
    ```typescript
                    organizationId: project.workspace.id,
                    organizationId: existingTask.organizationId,
    ```
    *Replacement*:
    ```typescript
                    organizationId: existingTask.organizationId,
    ```
  - **Lines 872-873**: Duplicate key in `bulkUpdateTaskPriority`.
    *Target*:
    ```typescript
                    organizationId: project.workspace.id,
                    organizationId: existingTask.organizationId,
    ```
    *Replacement*:
    ```typescript
                    organizationId: existingTask.organizationId,
    ```

---

### 2.6 Group F: API Routes

#### 20. `src/routes/v1/doc.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 17**: Duplicate key in `extractContext`.
    *Target*:
    ```typescript
    const extractContext = (req: Request) => ({
      organizationId: req.params.organizationId || req.params.id,
      projectId:
        req.params.projectId ||
        (req.baseUrl.includes("projects") ? req.params.id : undefined),
      taskId:
        req.params.taskId ||
        (req.baseUrl.includes("tasks") ? req.params.id : undefined),
      organizationId: req.params.organizationId,
    });
    ```
    *Replacement*:
    ```typescript
    const extractContext = (req: Request) => ({
      organizationId: req.params.organizationId || req.params.id,
      projectId:
        req.params.projectId ||
        (req.baseUrl.includes("projects") ? req.params.id : undefined),
      taskId:
        req.params.taskId ||
        (req.baseUrl.includes("tasks") ? req.params.id : undefined),
    });
    ```

#### 21. `src/routes/v1/objective.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 17**: Duplicate key in `extractContext`.
    *Target*: Same as `doc.routes.ts`, remove line 17 `organizationId: req.params.organizationId,`.

#### 22. `src/routes/v1/org.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 20**: Duplicate key in `extractContext`.
    *Target*: Same as `doc.routes.ts`, remove line 20 `organizationId: req.params.organizationId,`.

#### 23. `src/routes/v1/portfolio.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 17**: Duplicate key in `extractContext`.
    *Target*: Same as `doc.routes.ts`, remove line 17 `organizationId: req.params.organizationId,`.

#### 24. `src/routes/v1/project.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 19**: Duplicate key in `extractContext`.
    *Target*: Same as `doc.routes.ts`, remove line 19 `organizationId: req.params.organizationId,`.

#### 25. `src/routes/v1/rbac.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 16**: Duplicate key in `extractContext`.
    *Target*: Same as `doc.routes.ts`, remove line 16 `organizationId: req.params.organizationId,`.

#### 26. `src/routes/v1/task.routes.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 28**: Duplicate key in `extractContext`.
    *Target*: Same as `doc.routes.ts`, remove line 28 `organizationId: req.params.organizationId,`.

---

### 2.7 Group G: Seed Scripts

#### 27. `src/scripts/seed-templates.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Lines 256-257**: Duplicate key in `prisma.checklistTemplate.create` payload.
    *Target*:
    ```typescript
              organizationId: ws.id,
              organizationId: ws.organizationId,
    ```
    *Replacement*:
    ```typescript
              organizationId: ws.organizationId,
    ```

#### 28. `src/scripts/seed-test-data.ts`
- **Error Codes**: TS1117
- **Locations & Instructions**:
  - **Line 282**: Duplicate key in compound where key.
    *Target*:
    ```typescript
            organizationId_userId_organizationId: {
              organizationId: workspace.id,
              userId: u.id,
              organizationId: orgId,
            },
    ```
    *Replacement*:
    ```typescript
            organizationId_userId_organizationId: {
              organizationId: orgId,
              userId: u.id,
            },
    ```
  - **Line 289**: Duplicate key in create data.
    *Target*:
    ```typescript
          create: {
            organizationId: workspace.id,
            userId: u.id,
            organizationId: orgId,
          },
    ```
    *Replacement*:
    ```typescript
          create: {
            organizationId: orgId,
            userId: u.id,
          },
    ```
  - **Line 321**: Duplicate key in `prisma.pMProject.create`.
    *Target*:
    ```typescript
            organizationId: workspace.id,
            organizationId: orgId,
    ```
    *Replacement*:
    ```typescript
            organizationId: orgId,
    ```

---

## 3. Impact Assessment & Expected Reduction

- **Total Errors Before M1 Fixes**: 262 errors across 49 files.
- **Cat-1 (Syntactic Duplicate) Errors Resolved**: ~135 errors.
- **Cat-2B (Prisma Model Access) Errors Resolved**: ~17 errors.
- **Expected Error Reduction**: Resolving these 28 files eliminates **152 compilation errors** (58% of total compilation errors).

---

## 4. Verification Instructions

After applying the line-by-line fixes described above:
1. Run `npx tsc --noEmit`.
2. Verify that **all 135 Cat-1 errors** (TS1117, TS2300, TS2451) and **all 17 Cat-2B errors** (TS2551 `prisma.project` -> `prisma.pMProject`) are completely resolved.
3. Remaining errors will consist only of Cat-2A (Soft-link `include` relation removals), Cat-3 (Workspace model purge), and Cat-4/5/6 (Type mismatches / missing imports) scheduled for Milestones M2, M3, and M4.
