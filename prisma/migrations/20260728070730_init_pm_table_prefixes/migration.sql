/*
  Warnings:

  - You are about to drop the `automation_rules` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `checklist_templates` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `comment_reactions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `comments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `custom_field_definitions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `epics` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `key_results` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `kpi_ledger_entries` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `labels` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `milestones` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `objectives` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `portfolio_projects` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `portfolios` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_doc_activities` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_doc_comment_reactions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_doc_comments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_doc_favorites` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_doc_permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_doc_versions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_docs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_members` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_templates` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `task_activities` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `task_dependencies` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `task_labels` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `task_statuses` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `vault_items` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `vault_services` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `vaults` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `work_logs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `workflow_transitions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "automation_rules" DROP CONSTRAINT "automation_rules_project_id_fkey";

-- DropForeignKey
ALTER TABLE "comment_reactions" DROP CONSTRAINT "comment_reactions_comment_id_fkey";

-- DropForeignKey
ALTER TABLE "comments" DROP CONSTRAINT "comments_parent_id_fkey";

-- DropForeignKey
ALTER TABLE "comments" DROP CONSTRAINT "comments_task_id_fkey";

-- DropForeignKey
ALTER TABLE "custom_field_definitions" DROP CONSTRAINT "custom_field_definitions_project_id_fkey";

-- DropForeignKey
ALTER TABLE "epics" DROP CONSTRAINT "epics_project_id_fkey";

-- DropForeignKey
ALTER TABLE "key_results" DROP CONSTRAINT "key_results_objective_id_fkey";

-- DropForeignKey
ALTER TABLE "kpi_ledger_entries" DROP CONSTRAINT "kpi_ledger_entries_task_id_fkey";

-- DropForeignKey
ALTER TABLE "labels" DROP CONSTRAINT "labels_project_id_fkey";

-- DropForeignKey
ALTER TABLE "milestones" DROP CONSTRAINT "milestones_project_id_fkey";

-- DropForeignKey
ALTER TABLE "objectives" DROP CONSTRAINT "objectives_epic_id_fkey";

-- DropForeignKey
ALTER TABLE "objectives" DROP CONSTRAINT "objectives_project_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_epic_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_milestone_id_fkey";

-- DropForeignKey
ALTER TABLE "pm_tasks" DROP CONSTRAINT "pm_tasks_status_id_fkey";

-- DropForeignKey
ALTER TABLE "portfolio_projects" DROP CONSTRAINT "portfolio_projects_portfolio_id_fkey";

-- DropForeignKey
ALTER TABLE "portfolio_projects" DROP CONSTRAINT "portfolio_projects_project_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_activities" DROP CONSTRAINT "project_doc_activities_doc_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comment_reactions" DROP CONSTRAINT "project_doc_comment_reactions_comment_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comments" DROP CONSTRAINT "project_doc_comments_doc_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_comments" DROP CONSTRAINT "project_doc_comments_parent_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_favorites" DROP CONSTRAINT "project_doc_favorites_doc_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_permissions" DROP CONSTRAINT "project_doc_permissions_doc_id_fkey";

-- DropForeignKey
ALTER TABLE "project_doc_versions" DROP CONSTRAINT "project_doc_versions_doc_id_fkey";

-- DropForeignKey
ALTER TABLE "project_docs" DROP CONSTRAINT "project_docs_parent_id_fkey";

-- DropForeignKey
ALTER TABLE "project_docs" DROP CONSTRAINT "project_docs_project_id_fkey";

-- DropForeignKey
ALTER TABLE "project_members" DROP CONSTRAINT "project_members_project_id_fkey";

-- DropForeignKey
ALTER TABLE "task_activities" DROP CONSTRAINT "task_activities_task_id_fkey";

-- DropForeignKey
ALTER TABLE "task_dependencies" DROP CONSTRAINT "task_dependencies_blocked_task_id_fkey";

-- DropForeignKey
ALTER TABLE "task_dependencies" DROP CONSTRAINT "task_dependencies_blocking_task_id_fkey";

-- DropForeignKey
ALTER TABLE "task_labels" DROP CONSTRAINT "task_labels_label_id_fkey";

-- DropForeignKey
ALTER TABLE "task_labels" DROP CONSTRAINT "task_labels_task_id_fkey";

-- DropForeignKey
ALTER TABLE "task_statuses" DROP CONSTRAINT "task_statuses_project_id_fkey";

-- DropForeignKey
ALTER TABLE "vault_items" DROP CONSTRAINT "vault_items_service_id_fkey";

-- DropForeignKey
ALTER TABLE "vault_services" DROP CONSTRAINT "vault_services_vault_id_fkey";

-- DropForeignKey
ALTER TABLE "vaults" DROP CONSTRAINT "vaults_project_id_fkey";

-- DropForeignKey
ALTER TABLE "work_logs" DROP CONSTRAINT "work_logs_task_id_fkey";

-- DropForeignKey
ALTER TABLE "workflow_transitions" DROP CONSTRAINT "workflow_transitions_from_status_id_fkey";

-- DropForeignKey
ALTER TABLE "workflow_transitions" DROP CONSTRAINT "workflow_transitions_project_id_fkey";

-- DropForeignKey
ALTER TABLE "workflow_transitions" DROP CONSTRAINT "workflow_transitions_to_status_id_fkey";

-- DropTable
DROP TABLE "automation_rules";

-- DropTable
DROP TABLE "checklist_templates";

-- DropTable
DROP TABLE "comment_reactions";

-- DropTable
DROP TABLE "comments";

-- DropTable
DROP TABLE "custom_field_definitions";

-- DropTable
DROP TABLE "epics";

-- DropTable
DROP TABLE "key_results";

-- DropTable
DROP TABLE "kpi_ledger_entries";

-- DropTable
DROP TABLE "labels";

-- DropTable
DROP TABLE "milestones";

-- DropTable
DROP TABLE "objectives";

-- DropTable
DROP TABLE "portfolio_projects";

-- DropTable
DROP TABLE "portfolios";

-- DropTable
DROP TABLE "project_doc_activities";

-- DropTable
DROP TABLE "project_doc_comment_reactions";

-- DropTable
DROP TABLE "project_doc_comments";

-- DropTable
DROP TABLE "project_doc_favorites";

-- DropTable
DROP TABLE "project_doc_permissions";

-- DropTable
DROP TABLE "project_doc_versions";

-- DropTable
DROP TABLE "project_docs";

-- DropTable
DROP TABLE "project_members";

-- DropTable
DROP TABLE "project_templates";

-- DropTable
DROP TABLE "task_activities";

-- DropTable
DROP TABLE "task_dependencies";

-- DropTable
DROP TABLE "task_labels";

-- DropTable
DROP TABLE "task_statuses";

-- DropTable
DROP TABLE "vault_items";

-- DropTable
DROP TABLE "vault_services";

-- DropTable
DROP TABLE "vaults";

-- DropTable
DROP TABLE "work_logs";

-- DropTable
DROP TABLE "workflow_transitions";

-- CreateTable
CREATE TABLE "pm_project_members" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_vaults" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_vaults_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_vault_services" (
    "id" UUID NOT NULL,
    "vault_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_vault_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_vault_items" (
    "id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "note" TEXT,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_vault_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_task_statuses" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT,
    "category" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "progress_weight" INTEGER NOT NULL DEFAULT 0,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_task_statuses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_custom_field_definitions" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "options" JSONB,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_custom_field_definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_comments" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "parent_id" UUID,
    "content" TEXT NOT NULL,
    "is_edited" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_comment_reactions" (
    "id" UUID NOT NULL,
    "comment_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "emoji" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_comment_reactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_task_activities" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "oldValue" TEXT,
    "newValue" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_task_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_task_dependencies" (
    "id" UUID NOT NULL,
    "blocking_task_id" UUID NOT NULL,
    "blocked_task_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "dependencyType" TEXT NOT NULL DEFAULT 'blocks',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_task_dependencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_epics" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT NOT NULL DEFAULT '#6366f1',
    "start_date" TIMESTAMPTZ(6),
    "end_date" TIMESTAMPTZ(6),
    "status" TEXT NOT NULL DEFAULT 'open',
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_epics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_templates" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "category" TEXT NOT NULL,
    "is_system" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_labels" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_labels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_task_labels" (
    "task_id" UUID NOT NULL,
    "label_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_task_labels_pkey" PRIMARY KEY ("task_id","label_id","organization_id")
);

-- CreateTable
CREATE TABLE "pm_milestones" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "due_date" TIMESTAMPTZ(6),
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_workflow_transitions" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "from_status_id" UUID NOT NULL,
    "to_status_id" UUID NOT NULL,
    "required_role_id" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_workflow_transitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_automation_rules" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "trigger" TEXT NOT NULL,
    "trigger_val" TEXT,
    "action" TEXT NOT NULL,
    "action_val" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_automation_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_work_logs" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "hours_logged" DOUBLE PRECISION NOT NULL,
    "logged_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,

    CONSTRAINT "pm_work_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_checklist_templates" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "items" JSONB NOT NULL,
    "organization_id" UUID NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_checklist_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_objectives" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "progress" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "project_id" UUID NOT NULL,
    "epic_id" UUID,
    "organization_id" UUID NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_objectives_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_key_results" (
    "id" UUID NOT NULL,
    "objective_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "progress" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "target" TEXT NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_key_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_portfolios" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "organization_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_portfolios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_portfolio_projects" (
    "id" UUID NOT NULL,
    "portfolio_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_portfolio_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_docs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "parent_id" UUID,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "emoji" TEXT,
    "icon" TEXT,
    "cover_image" TEXT,
    "content" JSONB,
    "plain_text" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_by" UUID NOT NULL,
    "updated_by" UUID NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_docs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_doc_permissions" (
    "id" UUID NOT NULL,
    "doc_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "permission" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_doc_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_doc_comments" (
    "id" UUID NOT NULL,
    "doc_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "parent_id" UUID,
    "content" TEXT NOT NULL,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "is_edited" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_doc_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_doc_versions" (
    "id" UUID NOT NULL,
    "doc_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "content" JSONB NOT NULL,
    "created_by" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_doc_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_doc_activities" (
    "id" UUID NOT NULL,
    "doc_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_doc_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_doc_favorites" (
    "id" UUID NOT NULL,
    "doc_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "is_favorite" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_doc_favorites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_project_doc_comment_reactions" (
    "id" UUID NOT NULL,
    "comment_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "emoji" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_project_doc_comment_reactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pm_kpi_ledger_entries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "task_id" UUID,
    "organization_id" UUID NOT NULL,
    "points" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pm_kpi_ledger_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pm_project_members_organization_id_idx" ON "pm_project_members"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_project_members_project_id_user_id_organization_id_key" ON "pm_project_members"("project_id", "user_id", "organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_vaults_project_id_key" ON "pm_vaults"("project_id");

-- CreateIndex
CREATE INDEX "pm_vaults_organization_id_idx" ON "pm_vaults"("organization_id");

-- CreateIndex
CREATE INDEX "pm_vault_services_organization_id_idx" ON "pm_vault_services"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_vault_services_vault_id_name_organization_id_key" ON "pm_vault_services"("vault_id", "name", "organization_id");

-- CreateIndex
CREATE INDEX "pm_vault_items_organization_id_idx" ON "pm_vault_items"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_vault_items_service_id_key_organization_id_key" ON "pm_vault_items"("service_id", "key", "organization_id");

-- CreateIndex
CREATE INDEX "idx_task_statuses_org_id" ON "pm_task_statuses"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_task_statuses_project_id_name_key" ON "pm_task_statuses"("project_id", "name");

-- CreateIndex
CREATE INDEX "idx_custom_field_definitions_org_id" ON "pm_custom_field_definitions"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_custom_field_definitions_project_id_name_key" ON "pm_custom_field_definitions"("project_id", "name");

-- CreateIndex
CREATE INDEX "idx_comments_org_id" ON "pm_comments"("organization_id");

-- CreateIndex
CREATE INDEX "idx_comments_parent_id" ON "pm_comments"("parent_id");

-- CreateIndex
CREATE INDEX "pm_comment_reactions_organization_id_idx" ON "pm_comment_reactions"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_comment_reactions_user_emoji" ON "pm_comment_reactions"("comment_id", "user_id", "emoji", "organization_id");

-- CreateIndex
CREATE INDEX "idx_task_activities_org_id" ON "pm_task_activities"("organization_id");

-- CreateIndex
CREATE INDEX "idx_task_activities_task_id" ON "pm_task_activities"("task_id");

-- CreateIndex
CREATE INDEX "pm_task_dependencies_organization_id_idx" ON "pm_task_dependencies"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_task_dependencies_blocking_task_id_blocked_task_id_depen_key" ON "pm_task_dependencies"("blocking_task_id", "blocked_task_id", "dependencyType", "organization_id");

-- CreateIndex
CREATE INDEX "idx_epics_project_id" ON "pm_epics"("project_id");

-- CreateIndex
CREATE INDEX "idx_epics_org_id" ON "pm_epics"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_project_templates_slug_key" ON "pm_project_templates"("slug");

-- CreateIndex
CREATE INDEX "idx_labels_org_id" ON "pm_labels"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_labels_project_id_name_key" ON "pm_labels"("project_id", "name");

-- CreateIndex
CREATE INDEX "pm_task_labels_organization_id_idx" ON "pm_task_labels"("organization_id");

-- CreateIndex
CREATE INDEX "idx_milestones_project_id" ON "pm_milestones"("project_id");

-- CreateIndex
CREATE INDEX "idx_milestones_org_id" ON "pm_milestones"("organization_id");

-- CreateIndex
CREATE INDEX "pm_workflow_transitions_organization_id_idx" ON "pm_workflow_transitions"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_workflow_transitions_project_id_from_status_id_to_status_key" ON "pm_workflow_transitions"("project_id", "from_status_id", "to_status_id");

-- CreateIndex
CREATE INDEX "pm_automation_rules_organization_id_idx" ON "pm_automation_rules"("organization_id");

-- CreateIndex
CREATE INDEX "pm_work_logs_task_id_idx" ON "pm_work_logs"("task_id");

-- CreateIndex
CREATE INDEX "pm_work_logs_user_id_idx" ON "pm_work_logs"("user_id");

-- CreateIndex
CREATE INDEX "pm_work_logs_organization_id_idx" ON "pm_work_logs"("organization_id");

-- CreateIndex
CREATE INDEX "idx_objectives_project_id" ON "pm_objectives"("project_id");

-- CreateIndex
CREATE INDEX "idx_objectives_org_id" ON "pm_objectives"("organization_id");

-- CreateIndex
CREATE INDEX "idx_key_results_objective_id" ON "pm_key_results"("objective_id");

-- CreateIndex
CREATE INDEX "pm_key_results_organization_id_idx" ON "pm_key_results"("organization_id");

-- CreateIndex
CREATE INDEX "idx_portfolios_org_id" ON "pm_portfolios"("organization_id");

-- CreateIndex
CREATE INDEX "pm_portfolio_projects_organization_id_idx" ON "pm_portfolio_projects"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_portfolio_projects_portfolio_id_project_id_organization__key" ON "pm_portfolio_projects"("portfolio_id", "project_id", "organization_id");

-- CreateIndex
CREATE INDEX "idx_project_docs_project_id" ON "pm_project_docs"("project_id");

-- CreateIndex
CREATE INDEX "idx_project_docs_parent_id" ON "pm_project_docs"("parent_id");

-- CreateIndex
CREATE INDEX "idx_project_docs_created_by" ON "pm_project_docs"("created_by");

-- CreateIndex
CREATE INDEX "idx_project_doc_perms_doc_id" ON "pm_project_doc_permissions"("doc_id");

-- CreateIndex
CREATE INDEX "idx_project_doc_perms_user_id" ON "pm_project_doc_permissions"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_project_doc_permissions_doc_id_user_id_key" ON "pm_project_doc_permissions"("doc_id", "user_id");

-- CreateIndex
CREATE INDEX "idx_project_doc_comments_doc_id" ON "pm_project_doc_comments"("doc_id");

-- CreateIndex
CREATE INDEX "idx_project_doc_versions_doc_id" ON "pm_project_doc_versions"("doc_id");

-- CreateIndex
CREATE INDEX "idx_project_doc_activities_doc_id" ON "pm_project_doc_activities"("doc_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_project_doc_favorites_doc_id_user_id_key" ON "pm_project_doc_favorites"("doc_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pm_project_doc_comment_reactions_comment_id_user_id_emoji_key" ON "pm_project_doc_comment_reactions"("comment_id", "user_id", "emoji");

-- CreateIndex
CREATE INDEX "pm_kpi_ledger_entries_user_id_idx" ON "pm_kpi_ledger_entries"("user_id");

-- CreateIndex
CREATE INDEX "pm_kpi_ledger_entries_organization_id_idx" ON "pm_kpi_ledger_entries"("organization_id");

-- AddForeignKey
ALTER TABLE "pm_project_members" ADD CONSTRAINT "pm_project_members_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_vaults" ADD CONSTRAINT "pm_vaults_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_vault_services" ADD CONSTRAINT "pm_vault_services_vault_id_fkey" FOREIGN KEY ("vault_id") REFERENCES "pm_vaults"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_vault_items" ADD CONSTRAINT "pm_vault_items_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "pm_vault_services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_tasks" ADD CONSTRAINT "pm_tasks_epic_id_fkey" FOREIGN KEY ("epic_id") REFERENCES "pm_epics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_tasks" ADD CONSTRAINT "pm_tasks_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "pm_milestones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_tasks" ADD CONSTRAINT "pm_tasks_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "pm_task_statuses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_task_statuses" ADD CONSTRAINT "pm_task_statuses_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_custom_field_definitions" ADD CONSTRAINT "pm_custom_field_definitions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_comments" ADD CONSTRAINT "pm_comments_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "pm_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_comments" ADD CONSTRAINT "pm_comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "pm_comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_comment_reactions" ADD CONSTRAINT "pm_comment_reactions_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "pm_comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_task_activities" ADD CONSTRAINT "pm_task_activities_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "pm_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_task_dependencies" ADD CONSTRAINT "pm_task_dependencies_blocking_task_id_fkey" FOREIGN KEY ("blocking_task_id") REFERENCES "pm_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_task_dependencies" ADD CONSTRAINT "pm_task_dependencies_blocked_task_id_fkey" FOREIGN KEY ("blocked_task_id") REFERENCES "pm_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_epics" ADD CONSTRAINT "pm_epics_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_labels" ADD CONSTRAINT "pm_labels_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_task_labels" ADD CONSTRAINT "pm_task_labels_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "pm_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_task_labels" ADD CONSTRAINT "pm_task_labels_label_id_fkey" FOREIGN KEY ("label_id") REFERENCES "pm_labels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_milestones" ADD CONSTRAINT "pm_milestones_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_workflow_transitions" ADD CONSTRAINT "pm_workflow_transitions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_workflow_transitions" ADD CONSTRAINT "pm_workflow_transitions_from_status_id_fkey" FOREIGN KEY ("from_status_id") REFERENCES "pm_task_statuses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_workflow_transitions" ADD CONSTRAINT "pm_workflow_transitions_to_status_id_fkey" FOREIGN KEY ("to_status_id") REFERENCES "pm_task_statuses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_automation_rules" ADD CONSTRAINT "pm_automation_rules_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_work_logs" ADD CONSTRAINT "pm_work_logs_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "pm_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_objectives" ADD CONSTRAINT "pm_objectives_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_objectives" ADD CONSTRAINT "pm_objectives_epic_id_fkey" FOREIGN KEY ("epic_id") REFERENCES "pm_epics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_key_results" ADD CONSTRAINT "pm_key_results_objective_id_fkey" FOREIGN KEY ("objective_id") REFERENCES "pm_objectives"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_portfolio_projects" ADD CONSTRAINT "pm_portfolio_projects_portfolio_id_fkey" FOREIGN KEY ("portfolio_id") REFERENCES "pm_portfolios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_portfolio_projects" ADD CONSTRAINT "pm_portfolio_projects_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_docs" ADD CONSTRAINT "pm_project_docs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "pm_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_docs" ADD CONSTRAINT "pm_project_docs_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "pm_project_docs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_permissions" ADD CONSTRAINT "pm_project_doc_permissions_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "pm_project_docs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_comments" ADD CONSTRAINT "pm_project_doc_comments_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "pm_project_docs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_comments" ADD CONSTRAINT "pm_project_doc_comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "pm_project_doc_comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_versions" ADD CONSTRAINT "pm_project_doc_versions_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "pm_project_docs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_activities" ADD CONSTRAINT "pm_project_doc_activities_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "pm_project_docs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_favorites" ADD CONSTRAINT "pm_project_doc_favorites_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "pm_project_docs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_project_doc_comment_reactions" ADD CONSTRAINT "pm_project_doc_comment_reactions_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "pm_project_doc_comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pm_kpi_ledger_entries" ADD CONSTRAINT "pm_kpi_ledger_entries_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "pm_tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;
