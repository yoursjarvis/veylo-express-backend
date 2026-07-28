## 2026-07-26T11:40:51Z
You are m2_worker_2, the implementation worker for Milestone 2: Workspace & WorkspaceMember Purge.

Working Directory: /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/m2_worker_2
Project Root Directory: /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend

Required files to read:
- /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/ORIGINAL_REQUEST.md
- /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/PROJECT.md
- /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/m2_explorer_1/analysis.md
- /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/m2_explorer_2/analysis.md

Objective:
Execute the complete purge of all remaining Workspace and WorkspaceMember references across the codebase as detailed in the Explorer analysis reports.

Detailed Task Instructions:
1. Dead Files Deletion:
   Delete:
   - tests/unit/workspace.repository.test.ts
   - tests/unit/workspace.service.test.ts
   - tests/integration/workspace.routes.test.ts

2. Source Code & Script Refactoring:
   Follow the line-by-line instructions in m2_explorer_1/analysis.md and m2_explorer_2/analysis.md:
   - Security Middlewares & RBAC: project-access.middleware.ts, rbac.middleware.ts, rbac.service.ts, rbac.repository.ts, rbac.validator.ts, rbac.controller.ts.
   - Routes: routes/v1/index.ts, project.routes.ts, objective.routes.ts, portfolio.routes.ts, media.routes.ts.
   - Controllers: kpi.controller.ts, checklist-template.controller.ts, objective.controller.ts, project.controller.ts, audit-log.controller.ts, media.controller.ts, search.controller.ts.
   - Services & Repositories: org.repository.ts, org.service.ts, audit-log.service.ts, search.service.ts, media.service.ts, media.repository.ts, project.repository.ts, task.repository.ts, objective.repository.ts, task-extras.repository.ts, project.service.ts, objective.service.ts, task.service.ts.
   - Extensions, Validators & Seeds: audit-log.extension.ts, org.validator.ts, welcome.ts email template, seed-test-data.ts, seed-templates.ts.

3. Test Suite Refactoring:
   - tests/helpers/db.ts: Remove workspace and workspaceMember mock properties.
   - tests/helpers/factories.ts: Remove createWorkspace factory function and workspaceId property.
   - Refactor unit and integration test files to replace Workspace/WorkspaceMember references with Organization/Member and update route string assertions from /workspaces/ to /organizations/.

4. Verification:
   - Run `npx tsc --noEmit` from /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend.
   - Run `npx vitest run` from /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend.
   - Record exact commands and stdout/stderr output in your handoff report.

5. Handoff:
   Write your handoff report to /home/codeclouds-tanmoy/Personal/Veylo/veylo-express-backend/.agents/m2_worker_2/handoff.md with all changes, build/test results, and verification output.

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
