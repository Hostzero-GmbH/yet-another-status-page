import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Composable pages: the pages collection with its blocks and drafts, and the theme,
// status label and search indexing settings. The built-in pages themselves are created at
// startup (src/blocks/seed.ts), not here.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_services_expand" AS ENUM('auto', 'all', 'none');
  CREATE TYPE "public"."enum_pages_type" AS ENUM('home', 'incident', 'maintenance', 'history', 'page');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_services_expand" AS ENUM('auto', 'all', 'none');
  CREATE TYPE "public"."enum__pages_v_version_type" AS ENUM('home', 'incident', 'maintenance', 'history', 'page');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "pages_blocks_status_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"operational_show" boolean DEFAULT true,
  	"operational_text" varchar DEFAULT 'All systems are operational',
  	"degraded_show" boolean DEFAULT true,
  	"degraded_text" varchar DEFAULT 'Some systems are experiencing degraded performance',
  	"partial_show" boolean DEFAULT true,
  	"partial_text" varchar DEFAULT 'Some systems are experiencing partial outages',
  	"major_show" boolean DEFAULT true,
  	"major_text" varchar DEFAULT 'Major system outage in progress',
  	"maintenance_show" boolean DEFAULT true,
  	"maintenance_text" varchar DEFAULT 'Scheduled maintenance in progress',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"expand" "enum_pages_blocks_services_expand" DEFAULT 'auto',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_legend" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_maintenances" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Scheduled Maintenance',
  	"limit" numeric DEFAULT 10,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_incident_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Past Incidents',
  	"days" numeric DEFAULT 5,
  	"show_history_link" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_subscribe" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Stay informed',
  	"text" varchar DEFAULT 'Get notified about incidents and scheduled maintenance.',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_back_link" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar DEFAULT 'Back to status',
  	"show_copy_link" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_incident_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_incident_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Updates',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_maintenance_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_maintenance_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Updates',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_history_week" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Incident History',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"type" "enum_pages_type" DEFAULT 'page',
  	"slug" varchar,
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"service_groups_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_status_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"operational_show" boolean DEFAULT true,
  	"operational_text" varchar DEFAULT 'All systems are operational',
  	"degraded_show" boolean DEFAULT true,
  	"degraded_text" varchar DEFAULT 'Some systems are experiencing degraded performance',
  	"partial_show" boolean DEFAULT true,
  	"partial_text" varchar DEFAULT 'Some systems are experiencing partial outages',
  	"major_show" boolean DEFAULT true,
  	"major_text" varchar DEFAULT 'Major system outage in progress',
  	"maintenance_show" boolean DEFAULT true,
  	"maintenance_text" varchar DEFAULT 'Scheduled maintenance in progress',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"expand" "enum__pages_v_blocks_services_expand" DEFAULT 'auto',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_legend" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_maintenances" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Scheduled Maintenance',
  	"limit" numeric DEFAULT 10,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_incident_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Past Incidents',
  	"days" numeric DEFAULT 5,
  	"show_history_link" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_subscribe" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Stay informed',
  	"text" varchar DEFAULT 'Get notified about incidents and scheduled maintenance.',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_back_link" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar DEFAULT 'Back to status',
  	"show_copy_link" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_incident_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_incident_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Updates',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_maintenance_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_maintenance_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Updates',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history_week" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Incident History',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_type" "enum__pages_v_version_type" DEFAULT 'page',
  	"version_slug" varchar,
  	"version_description" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"service_groups_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "settings" ADD COLUMN "search_indexing" boolean DEFAULT true;
  ALTER TABLE "settings" ADD COLUMN "accent_color" varchar DEFAULT '#2b303b' NOT NULL;
  ALTER TABLE "settings" ADD COLUMN "accent_color_dark" varchar DEFAULT '#eeeff1' NOT NULL;
  ALTER TABLE "settings" ADD COLUMN "custom_css" varchar;
  ALTER TABLE "settings" ADD COLUMN "status_labels_service_operational" varchar DEFAULT 'Operational';
  ALTER TABLE "settings" ADD COLUMN "status_labels_service_degraded" varchar DEFAULT 'Degraded Performance';
  ALTER TABLE "settings" ADD COLUMN "status_labels_service_partial" varchar DEFAULT 'Partial Outage';
  ALTER TABLE "settings" ADD COLUMN "status_labels_service_major" varchar DEFAULT 'Major Outage';
  ALTER TABLE "settings" ADD COLUMN "status_labels_service_maintenance" varchar DEFAULT 'Maintenance';
  ALTER TABLE "settings" ADD COLUMN "status_labels_incident_investigating" varchar DEFAULT 'Investigating';
  ALTER TABLE "settings" ADD COLUMN "status_labels_incident_identified" varchar DEFAULT 'Identified';
  ALTER TABLE "settings" ADD COLUMN "status_labels_incident_monitoring" varchar DEFAULT 'Monitoring';
  ALTER TABLE "settings" ADD COLUMN "status_labels_incident_resolved" varchar DEFAULT 'Resolved';
  ALTER TABLE "settings" ADD COLUMN "status_labels_incident_ongoing" varchar DEFAULT 'Ongoing';
  ALTER TABLE "settings" ADD COLUMN "status_labels_maintenance_upcoming" varchar DEFAULT 'Scheduled';
  ALTER TABLE "settings" ADD COLUMN "status_labels_maintenance_in_progress" varchar DEFAULT 'In Progress';
  ALTER TABLE "settings" ADD COLUMN "status_labels_maintenance_completed" varchar DEFAULT 'Completed';
  ALTER TABLE "settings" ADD COLUMN "status_labels_maintenance_cancelled" varchar DEFAULT 'Cancelled';
  ALTER TABLE "pages_blocks_status_banner" ADD CONSTRAINT "pages_blocks_status_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_services" ADD CONSTRAINT "pages_blocks_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_legend" ADD CONSTRAINT "pages_blocks_legend_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_maintenances" ADD CONSTRAINT "pages_blocks_maintenances_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_incident_history" ADD CONSTRAINT "pages_blocks_incident_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_subscribe" ADD CONSTRAINT "pages_blocks_subscribe_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_back_link" ADD CONSTRAINT "pages_blocks_back_link_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_incident_summary" ADD CONSTRAINT "pages_blocks_incident_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_incident_updates" ADD CONSTRAINT "pages_blocks_incident_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_maintenance_summary" ADD CONSTRAINT "pages_blocks_maintenance_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_maintenance_updates" ADD CONSTRAINT "pages_blocks_maintenance_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_week" ADD CONSTRAINT "pages_blocks_history_week_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_service_groups_fk" FOREIGN KEY ("service_groups_id") REFERENCES "public"."service_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_status_banner" ADD CONSTRAINT "_pages_v_blocks_status_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_services" ADD CONSTRAINT "_pages_v_blocks_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_legend" ADD CONSTRAINT "_pages_v_blocks_legend_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_maintenances" ADD CONSTRAINT "_pages_v_blocks_maintenances_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_incident_history" ADD CONSTRAINT "_pages_v_blocks_incident_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_subscribe" ADD CONSTRAINT "_pages_v_blocks_subscribe_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_back_link" ADD CONSTRAINT "_pages_v_blocks_back_link_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_incident_summary" ADD CONSTRAINT "_pages_v_blocks_incident_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_incident_updates" ADD CONSTRAINT "_pages_v_blocks_incident_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_maintenance_summary" ADD CONSTRAINT "_pages_v_blocks_maintenance_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_maintenance_updates" ADD CONSTRAINT "_pages_v_blocks_maintenance_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_week" ADD CONSTRAINT "_pages_v_blocks_history_week_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_service_groups_fk" FOREIGN KEY ("service_groups_id") REFERENCES "public"."service_groups"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_status_banner_order_idx" ON "pages_blocks_status_banner" USING btree ("_order");
  CREATE INDEX "pages_blocks_status_banner_parent_id_idx" ON "pages_blocks_status_banner" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_status_banner_path_idx" ON "pages_blocks_status_banner" USING btree ("_path");
  CREATE INDEX "pages_blocks_services_order_idx" ON "pages_blocks_services" USING btree ("_order");
  CREATE INDEX "pages_blocks_services_parent_id_idx" ON "pages_blocks_services" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_services_path_idx" ON "pages_blocks_services" USING btree ("_path");
  CREATE INDEX "pages_blocks_legend_order_idx" ON "pages_blocks_legend" USING btree ("_order");
  CREATE INDEX "pages_blocks_legend_parent_id_idx" ON "pages_blocks_legend" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_legend_path_idx" ON "pages_blocks_legend" USING btree ("_path");
  CREATE INDEX "pages_blocks_maintenances_order_idx" ON "pages_blocks_maintenances" USING btree ("_order");
  CREATE INDEX "pages_blocks_maintenances_parent_id_idx" ON "pages_blocks_maintenances" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_maintenances_path_idx" ON "pages_blocks_maintenances" USING btree ("_path");
  CREATE INDEX "pages_blocks_incident_history_order_idx" ON "pages_blocks_incident_history" USING btree ("_order");
  CREATE INDEX "pages_blocks_incident_history_parent_id_idx" ON "pages_blocks_incident_history" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_incident_history_path_idx" ON "pages_blocks_incident_history" USING btree ("_path");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_subscribe_order_idx" ON "pages_blocks_subscribe" USING btree ("_order");
  CREATE INDEX "pages_blocks_subscribe_parent_id_idx" ON "pages_blocks_subscribe" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_subscribe_path_idx" ON "pages_blocks_subscribe" USING btree ("_path");
  CREATE INDEX "pages_blocks_back_link_order_idx" ON "pages_blocks_back_link" USING btree ("_order");
  CREATE INDEX "pages_blocks_back_link_parent_id_idx" ON "pages_blocks_back_link" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_back_link_path_idx" ON "pages_blocks_back_link" USING btree ("_path");
  CREATE INDEX "pages_blocks_incident_summary_order_idx" ON "pages_blocks_incident_summary" USING btree ("_order");
  CREATE INDEX "pages_blocks_incident_summary_parent_id_idx" ON "pages_blocks_incident_summary" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_incident_summary_path_idx" ON "pages_blocks_incident_summary" USING btree ("_path");
  CREATE INDEX "pages_blocks_incident_updates_order_idx" ON "pages_blocks_incident_updates" USING btree ("_order");
  CREATE INDEX "pages_blocks_incident_updates_parent_id_idx" ON "pages_blocks_incident_updates" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_incident_updates_path_idx" ON "pages_blocks_incident_updates" USING btree ("_path");
  CREATE INDEX "pages_blocks_maintenance_summary_order_idx" ON "pages_blocks_maintenance_summary" USING btree ("_order");
  CREATE INDEX "pages_blocks_maintenance_summary_parent_id_idx" ON "pages_blocks_maintenance_summary" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_maintenance_summary_path_idx" ON "pages_blocks_maintenance_summary" USING btree ("_path");
  CREATE INDEX "pages_blocks_maintenance_updates_order_idx" ON "pages_blocks_maintenance_updates" USING btree ("_order");
  CREATE INDEX "pages_blocks_maintenance_updates_parent_id_idx" ON "pages_blocks_maintenance_updates" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_maintenance_updates_path_idx" ON "pages_blocks_maintenance_updates" USING btree ("_path");
  CREATE INDEX "pages_blocks_history_week_order_idx" ON "pages_blocks_history_week" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_week_parent_id_idx" ON "pages_blocks_history_week" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_week_path_idx" ON "pages_blocks_history_week" USING btree ("_path");
  CREATE INDEX "pages_type_idx" ON "pages" USING btree ("type");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_service_groups_id_idx" ON "pages_rels" USING btree ("service_groups_id");
  CREATE INDEX "_pages_v_blocks_status_banner_order_idx" ON "_pages_v_blocks_status_banner" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_status_banner_parent_id_idx" ON "_pages_v_blocks_status_banner" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_status_banner_path_idx" ON "_pages_v_blocks_status_banner" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_services_order_idx" ON "_pages_v_blocks_services" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_services_parent_id_idx" ON "_pages_v_blocks_services" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_services_path_idx" ON "_pages_v_blocks_services" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_legend_order_idx" ON "_pages_v_blocks_legend" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_legend_parent_id_idx" ON "_pages_v_blocks_legend" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_legend_path_idx" ON "_pages_v_blocks_legend" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_maintenances_order_idx" ON "_pages_v_blocks_maintenances" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_maintenances_parent_id_idx" ON "_pages_v_blocks_maintenances" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_maintenances_path_idx" ON "_pages_v_blocks_maintenances" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_incident_history_order_idx" ON "_pages_v_blocks_incident_history" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_incident_history_parent_id_idx" ON "_pages_v_blocks_incident_history" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_incident_history_path_idx" ON "_pages_v_blocks_incident_history" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_subscribe_order_idx" ON "_pages_v_blocks_subscribe" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_subscribe_parent_id_idx" ON "_pages_v_blocks_subscribe" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_subscribe_path_idx" ON "_pages_v_blocks_subscribe" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_back_link_order_idx" ON "_pages_v_blocks_back_link" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_back_link_parent_id_idx" ON "_pages_v_blocks_back_link" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_back_link_path_idx" ON "_pages_v_blocks_back_link" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_incident_summary_order_idx" ON "_pages_v_blocks_incident_summary" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_incident_summary_parent_id_idx" ON "_pages_v_blocks_incident_summary" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_incident_summary_path_idx" ON "_pages_v_blocks_incident_summary" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_incident_updates_order_idx" ON "_pages_v_blocks_incident_updates" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_incident_updates_parent_id_idx" ON "_pages_v_blocks_incident_updates" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_incident_updates_path_idx" ON "_pages_v_blocks_incident_updates" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_maintenance_summary_order_idx" ON "_pages_v_blocks_maintenance_summary" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_maintenance_summary_parent_id_idx" ON "_pages_v_blocks_maintenance_summary" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_maintenance_summary_path_idx" ON "_pages_v_blocks_maintenance_summary" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_maintenance_updates_order_idx" ON "_pages_v_blocks_maintenance_updates" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_maintenance_updates_parent_id_idx" ON "_pages_v_blocks_maintenance_updates" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_maintenance_updates_path_idx" ON "_pages_v_blocks_maintenance_updates" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_history_week_order_idx" ON "_pages_v_blocks_history_week" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_week_parent_id_idx" ON "_pages_v_blocks_history_week" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_week_path_idx" ON "_pages_v_blocks_history_week" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_type_idx" ON "_pages_v" USING btree ("version_type");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_service_groups_id_idx" ON "_pages_v_rels" USING btree ("service_groups_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_status_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_legend" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_maintenances" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_incident_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_subscribe" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_back_link" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_incident_summary" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_incident_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_maintenance_summary" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_maintenance_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_history_week" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_status_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_legend" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_maintenances" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_incident_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_subscribe" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_back_link" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_incident_summary" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_incident_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_maintenance_summary" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_maintenance_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_history_week" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_status_banner" CASCADE;
  DROP TABLE "pages_blocks_services" CASCADE;
  DROP TABLE "pages_blocks_legend" CASCADE;
  DROP TABLE "pages_blocks_maintenances" CASCADE;
  DROP TABLE "pages_blocks_incident_history" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_subscribe" CASCADE;
  DROP TABLE "pages_blocks_back_link" CASCADE;
  DROP TABLE "pages_blocks_incident_summary" CASCADE;
  DROP TABLE "pages_blocks_incident_updates" CASCADE;
  DROP TABLE "pages_blocks_maintenance_summary" CASCADE;
  DROP TABLE "pages_blocks_maintenance_updates" CASCADE;
  DROP TABLE "pages_blocks_history_week" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_status_banner" CASCADE;
  DROP TABLE "_pages_v_blocks_services" CASCADE;
  DROP TABLE "_pages_v_blocks_legend" CASCADE;
  DROP TABLE "_pages_v_blocks_maintenances" CASCADE;
  DROP TABLE "_pages_v_blocks_incident_history" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_subscribe" CASCADE;
  DROP TABLE "_pages_v_blocks_back_link" CASCADE;
  DROP TABLE "_pages_v_blocks_incident_summary" CASCADE;
  DROP TABLE "_pages_v_blocks_incident_updates" CASCADE;
  DROP TABLE "_pages_v_blocks_maintenance_summary" CASCADE;
  DROP TABLE "_pages_v_blocks_maintenance_updates" CASCADE;
  DROP TABLE "_pages_v_blocks_history_week" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pages_fk";
  
  DROP INDEX "payload_locked_documents_rels_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pages_id";
  ALTER TABLE "settings" DROP COLUMN "search_indexing";
  ALTER TABLE "settings" DROP COLUMN "accent_color";
  ALTER TABLE "settings" DROP COLUMN "accent_color_dark";
  ALTER TABLE "settings" DROP COLUMN "custom_css";
  ALTER TABLE "settings" DROP COLUMN "status_labels_service_operational";
  ALTER TABLE "settings" DROP COLUMN "status_labels_service_degraded";
  ALTER TABLE "settings" DROP COLUMN "status_labels_service_partial";
  ALTER TABLE "settings" DROP COLUMN "status_labels_service_major";
  ALTER TABLE "settings" DROP COLUMN "status_labels_service_maintenance";
  ALTER TABLE "settings" DROP COLUMN "status_labels_incident_investigating";
  ALTER TABLE "settings" DROP COLUMN "status_labels_incident_identified";
  ALTER TABLE "settings" DROP COLUMN "status_labels_incident_monitoring";
  ALTER TABLE "settings" DROP COLUMN "status_labels_incident_resolved";
  ALTER TABLE "settings" DROP COLUMN "status_labels_incident_ongoing";
  ALTER TABLE "settings" DROP COLUMN "status_labels_maintenance_upcoming";
  ALTER TABLE "settings" DROP COLUMN "status_labels_maintenance_in_progress";
  ALTER TABLE "settings" DROP COLUMN "status_labels_maintenance_completed";
  ALTER TABLE "settings" DROP COLUMN "status_labels_maintenance_cancelled";
  DROP TYPE "public"."enum_pages_blocks_services_expand";
  DROP TYPE "public"."enum_pages_type";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_services_expand";
  DROP TYPE "public"."enum__pages_v_version_type";
  DROP TYPE "public"."enum__pages_v_version_status";`)
}
