-- DropForeignKey
ALTER TABLE "automation_rules" DROP CONSTRAINT "automation_rules_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "checklist_templates" DROP CONSTRAINT "checklist_templates_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "comment_reactions" DROP CONSTRAINT "comment_reactions_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "comment_reactions" DROP CONSTRAINT "comment_reactions_user_id_fkey";

-- DropForeignKey
ALTER TABLE "comments" DROP CONSTRAINT "comments_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "comments" DROP CONSTRAINT "comments_user_id_fkey";

-- DropForeignKey
ALTER TABLE "custom_field_definitions" DROP CONSTRAINT "custom_field_definitions_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "epics" DROP CONSTRAINT "epics_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "hiring_jobs" DROP CONSTRAINT "hiring_jobs_org_id_fkey";

-- DropForeignKey
ALTER TABLE "hr_employees" DROP CONSTRAINT "hr_employees_org_id_fkey";

-- DropForeignKey
ALTER TABLE "key_results" DROP CONSTRAINT "key_results_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "kpi_ledger_entries" DROP CONSTRAINT "kpi_ledger_entries_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "kpi_ledger_entries" DROP CONSTRAINT "kpi_ledger_entries_user_id_fkey";

-- DropForeignKey
ALTER TABLE "labels" DROP CONSTRAINT "labels_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "milestones" DROP CONSTRAINT "milestones_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_project_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_task_id_fkey";

-- DropForeignKey
ALTER TABLE "objectives" DROP CONSTRAINT "objectives_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_project_teams" DROP CONSTRAINT "pm_project_teams_team_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_projects" DROP CONSTRAINT "pm_projects_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_projects" DROP CONSTRAINT "pm_projects_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_sprints" DROP CONSTRAINT "pm_sprints_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_assignee_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_reporter_id_fkey";

-- DropForeignKey
ALTER TABLE "portfolio_projects" DROP CONSTRAINT "portfolio_projects_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "portfolios" DROP CONSTRAINT "portfolios_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "portfolios" DROP CONSTRAINT "portfolios_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_activities" DROP CONSTRAINT "project_doc_activities_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_activities" DROP CONSTRAINT "project_doc_activities_user_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comment_reactions" DROP CONSTRAINT "project_doc_comment_reactions_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comment_reactions" DROP CONSTRAINT "project_doc_comment_reactions_user_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comments" DROP CONSTRAINT "project_doc_comments_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comments" DROP CONSTRAINT "project_doc_comments_user_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_favorites" DROP CONSTRAINT "project_doc_favorites_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_favorites" DROP CONSTRAINT "project_doc_favorites_user_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_permissions" DROP CONSTRAINT "project_doc_permissions_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_permissions" DROP CONSTRAINT "project_doc_permissions_user_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_versions" DROP CONSTRAINT "project_doc_versions_created_by_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_versions" DROP CONSTRAINT "project_doc_versions_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_docs" DROP CONSTRAINT "project_docs_created_by_fkey";

-- DropForeignKey
ALTER TABLE "project_docs" DROP CONSTRAINT "project_docs_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_docs" DROP CONSTRAINT "project_docs_updated_by_fkey";

-- DropForeignKey
ALTER TABLE "project_members" DROP CONSTRAINT "project_members_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "project_members" DROP CONSTRAINT "project_members_user_id_fkey";

-- DropForeignKey
ALTER TABLE "slack_webhooks" DROP CONSTRAINT "slack_webhooks_project_id_fkey";

-- DropForeignKey
ALTER TABLE "task_activities" DROP CONSTRAINT "task_activities_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "task_activities" DROP CONSTRAINT "task_activities_user_id_fkey";

-- DropForeignKey
ALTER TABLE "task_dependencies" DROP CONSTRAINT "task_dependencies_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "task_labels" DROP CONSTRAINT "task_labels_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "task_statuses" DROP CONSTRAINT "task_statuses_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "vault_items" DROP CONSTRAINT "vault_items_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "vault_services" DROP CONSTRAINT "vault_services_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "vaults" DROP CONSTRAINT "vaults_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "work_logs" DROP CONSTRAINT "work_logs_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "work_logs" DROP CONSTRAINT "work_logs_user_id_fkey";

-- DropForeignKey
ALTER TABLE "workflow_transitions" DROP CONSTRAINT "workflow_transitions_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "workflow_transitions" DROP CONSTRAINT "workflow_transitions_required_role_id_fkey";
