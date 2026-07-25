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
