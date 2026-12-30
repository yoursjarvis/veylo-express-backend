export const PERMISSIONS = {
  // --- Admin Scope (admin:*) ---
  ADMIN_ORGANIZATION_READ: "admin:organization:read",
  ADMIN_ORGANIZATION_UPDATE: "admin:organization:update",
  ADMIN_ORGANIZATION_DELETE: "admin:organization:delete",
  ADMIN_APPS_MANAGE: "admin:apps:manage",
  ADMIN_MEMBERS_INVITE: "admin:members:invite",
  ADMIN_MEMBERS_MANAGE: "admin:members:manage",
  ADMIN_TEAMS_MANAGE: "admin:teams:manage",
  ADMIN_ROLES_MANAGE: "admin:roles:manage",
  ADMIN_AUDIT_LOG_READ: "admin:audit-log:read",
  ADMIN_AUDIT_LOG_EXPORT: "admin:audit-log:export",

  // --- PM Domain: Projects (pm:project:*) ---
  PM_PROJECT_CREATE: "pm:project:create",
  PM_PROJECT_READ: "pm:project:read",
  PM_PROJECT_UPDATE: "pm:project:update",
  PM_PROJECT_DELETE: "pm:project:delete",
  PM_PROJECT_RESTORE: "pm:project:restore",
  PM_PROJECT_FORCE_DELETE: "pm:project:force-delete",
  PM_PROJECT_VAULT_READ: "pm:project-vault:read",

  // --- PM Domain: Project Statuses ---
  PM_PROJECT_STATUS_CREATE: "pm:project-status:create",
  PM_PROJECT_STATUS_READ: "pm:project-status:read",
  PM_PROJECT_STATUS_UPDATE: "pm:project-status:update",
  PM_PROJECT_STATUS_DELETE: "pm:project-status:delete",
  PM_PROJECT_STATUS_RESTORE: "pm:project-status:restore",
  PM_PROJECT_STATUS_FORCE_DELETE: "pm:project-status:force-delete",

  // --- PM Domain: Project Custom Fields ---
  PM_PROJECT_CUSTOM_FIELD_CREATE: "pm:project-custom-field:create",
  PM_PROJECT_CUSTOM_FIELD_READ: "pm:project-custom-field:read",
  PM_PROJECT_CUSTOM_FIELD_DELETE: "pm:project-custom-field:delete",
  PM_PROJECT_CUSTOM_FIELD_RESTORE: "pm:project-custom-field:restore",
  PM_PROJECT_CUSTOM_FIELD_FORCE_DELETE: "pm:project-custom-field:force-delete",

  // --- PM Domain: Project Webhooks ---
  PM_PROJECT_WEBHOOK_CREATE: "pm:project-webhook:create",
  PM_PROJECT_WEBHOOK_READ: "pm:project-webhook:read",
  PM_PROJECT_WEBHOOK_DELETE: "pm:project-webhook:delete",

  // --- PM Domain: Project Epics ---
  PM_PROJECT_EPIC_CREATE: "pm:project-epic:create",
  PM_PROJECT_EPIC_READ: "pm:project-epic:read",
  PM_PROJECT_EPIC_UPDATE: "pm:project-epic:update",
  PM_PROJECT_EPIC_DELETE: "pm:project-epic:delete",
  PM_PROJECT_EPIC_RESTORE: "pm:project-epic:restore",
  PM_PROJECT_EPIC_FORCE_DELETE: "pm:project-epic:force-delete",

  // --- PM Domain: Project Labels ---
  PM_PROJECT_LABEL_CREATE: "pm:project-label:create",
  PM_PROJECT_LABEL_READ: "pm:project-label:read",
  PM_PROJECT_LABEL_UPDATE: "pm:project-label:update",
  PM_PROJECT_LABEL_DELETE: "pm:project-label:delete",
  PM_PROJECT_LABEL_RESTORE: "pm:project-label:restore",
  PM_PROJECT_LABEL_FORCE_DELETE: "pm:project-label:force-delete",

  // --- PM Domain: Project Milestones ---
  PM_PROJECT_MILESTONE_CREATE: "pm:project-milestone:create",
  PM_PROJECT_MILESTONE_READ: "pm:project-milestone:read",
  PM_PROJECT_MILESTONE_UPDATE: "pm:project-milestone:update",
  PM_PROJECT_MILESTONE_DELETE: "pm:project-milestone:delete",
  PM_PROJECT_MILESTONE_RESTORE: "pm:project-milestone:restore",
  PM_PROJECT_MILESTONE_FORCE_DELETE: "pm:project-milestone:force-delete",

  // --- PM Domain: Project Docs ---
  PM_PROJECT_DOC_CREATE: "pm:project-doc:create",
  PM_PROJECT_DOC_VIEW: "pm:project-doc:view",
  PM_PROJECT_DOC_EDIT: "pm:project-doc:edit",
  PM_PROJECT_DOC_DELETE: "pm:project-doc:delete",
  PM_PROJECT_DOC_RESTORE: "pm:project-doc:restore",

  // --- PM Domain: Checklist Templates ---
  PM_CHECKLIST_TEMPLATE_READ: "pm:checklist-template:read",
  PM_CHECKLIST_TEMPLATE_CREATE: "pm:checklist-template:create",
  PM_CHECKLIST_TEMPLATE_UPDATE: "pm:checklist-template:update",
  PM_CHECKLIST_TEMPLATE_DELETE: "pm:checklist-template:delete",

  // --- PM Domain: KPI ---
  PM_KPI_VIEW_ADMIN: "pm:kpi:view-admin",
  PM_KPI_VIEW_MEMBER: "pm:kpi:view-member",

  // --- PM Domain: Tasks (pm:task:*) ---
  PM_TASK_CREATE: "pm:task:create",
  PM_TASK_READ: "pm:task:read",
  PM_TASK_UPDATE: "pm:task:update",
  PM_TASK_DELETE: "pm:task:delete",
  PM_TASK_RESTORE: "pm:task:restore",
  PM_TASK_FORCE_DELETE: "pm:task:force-delete",
  PM_TASK_COMMENT: "pm:task:comment",
  PM_TASK_DELETE_OWN_COMMENT: "pm:task:delete-own-comment",
  PM_TASK_DELETE_ANY_COMMENT: "pm:task:delete-any-comment",

  // --- PM Domain: Docs (pm:doc:*) ---
  PM_DOC_READ: "pm:doc:read",
  PM_DOC_CREATE: "pm:doc:create",
  PM_DOC_UPDATE: "pm:doc:update",
  PM_DOC_DELETE: "pm:doc:delete",
  PM_DOC_RESTORE: "pm:doc:restore",
  PM_DOC_FORCE_DELETE: "pm:doc:force-delete",

  // --- PM Domain: Epics (pm:epic:*) ---
  PM_EPIC_READ: "pm:epic:read",
  PM_EPIC_CREATE: "pm:epic:create",
  PM_EPIC_UPDATE: "pm:epic:update",
  PM_EPIC_DELETE: "pm:epic:delete",
  PM_EPIC_RESTORE: "pm:epic:restore",
  PM_EPIC_FORCE_DELETE: "pm:epic:force-delete",

  // --- PM Domain: Sprints (pm:sprint:*) ---
  PM_SPRINT_READ: "pm:sprint:read",
  PM_SPRINT_CREATE: "pm:sprint:create",
  PM_SPRINT_UPDATE: "pm:sprint:update",
  PM_SPRINT_DELETE: "pm:sprint:delete",
  PM_SPRINT_RESTORE: "pm:sprint:restore",
  PM_SPRINT_FORCE_DELETE: "pm:sprint:force-delete",

  // --- PM Domain: Milestones (pm:milestone:*) ---
  PM_MILESTONE_READ: "pm:milestone:read",
  PM_MILESTONE_CREATE: "pm:milestone:create",
  PM_MILESTONE_UPDATE: "pm:milestone:update",
  PM_MILESTONE_DELETE: "pm:milestone:delete",
  PM_MILESTONE_RESTORE: "pm:milestone:restore",
  PM_MILESTONE_FORCE_DELETE: "pm:milestone:force-delete",

  // --- PM Domain: Portfolios (pm:portfolio:*) ---
  PM_PORTFOLIO_READ: "pm:portfolio:read",
  PM_PORTFOLIO_CREATE: "pm:portfolio:create",
  PM_PORTFOLIO_UPDATE: "pm:portfolio:update",
  PM_PORTFOLIO_DELETE: "pm:portfolio:delete",
  PM_PORTFOLIO_RESTORE: "pm:portfolio:restore",
  PM_PORTFOLIO_FORCE_DELETE: "pm:portfolio:force-delete",

  // --- PM Domain: Goals & OKRs (pm:goal-okrs:*) ---
  PM_GOAL_OKRS_READ: "pm:goal-okrs:read",
  PM_GOAL_OKRS_CREATE: "pm:goal-okrs:create",
  PM_GOAL_OKRS_UPDATE: "pm:goal-okrs:update",
  PM_GOAL_OKRS_DELETE: "pm:goal-okrs:delete",
  PM_GOAL_OKRS_RESTORE: "pm:goal-okrs:restore",
  PM_GOAL_OKRS_FORCE_DELETE: "pm:goal-okrs:force-delete",

  // --- HRMS Scope (hrms:*) ---
  HRMS_EMPLOYEE_READ: "hrms:employee:read",
  HRMS_EMPLOYEE_MANAGE: "hrms:employee:manage",
  HRMS_LEAVE_REQUEST: "hrms:leave:request",
  HRMS_LEAVE_APPROVE: "hrms:leave:approve",
  HRMS_PAYROLL_READ: "hrms:payroll:read",
  HRMS_PAYROLL_MANAGE: "hrms:payroll:manage",

  // --- Hiring Scope (hiring:*) ---
  HIRING_JOB_CREATE: "hiring:job:create",
  HIRING_JOB_READ: "hiring:job:read",
  HIRING_JOB_UPDATE: "hiring:job:update",
  HIRING_CANDIDATE_MANAGE: "hiring:candidate:manage",
  HIRING_INTERVIEW_SCHEDULE: "hiring:interview:schedule",
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
