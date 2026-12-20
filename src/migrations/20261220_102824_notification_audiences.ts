import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Subscriber groups, and an audience (all subscribers, or chosen groups and subscribers) on
// incidents, maintenances, their templates and notifications. The audience defaults to all
// subscribers, so existing documents notify the same people as before.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_incidents_audience" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum_maintenances_audience" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum_incident_templates_audience" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum_maintenance_templates_audience" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum_notifications_audience" AS ENUM('all', 'selected');
  CREATE TABLE "notifications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subscriber_groups_id" integer,
  	"subscribers_id" integer
  );
  
  CREATE TABLE "subscribers_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subscriber_groups_id" integer
  );
  
  CREATE TABLE "subscriber_groups" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "incidents" ADD COLUMN "audience" "enum_incidents_audience" DEFAULT 'all';
  ALTER TABLE "incidents_rels" ADD COLUMN "subscriber_groups_id" integer;
  ALTER TABLE "incidents_rels" ADD COLUMN "subscribers_id" integer;
  ALTER TABLE "maintenances" ADD COLUMN "audience" "enum_maintenances_audience" DEFAULT 'all';
  ALTER TABLE "maintenances_rels" ADD COLUMN "subscriber_groups_id" integer;
  ALTER TABLE "maintenances_rels" ADD COLUMN "subscribers_id" integer;
  ALTER TABLE "incident_templates" ADD COLUMN "audience" "enum_incident_templates_audience" DEFAULT 'all';
  ALTER TABLE "incident_templates_rels" ADD COLUMN "subscriber_groups_id" integer;
  ALTER TABLE "incident_templates_rels" ADD COLUMN "subscribers_id" integer;
  ALTER TABLE "maintenance_templates" ADD COLUMN "audience" "enum_maintenance_templates_audience" DEFAULT 'all';
  ALTER TABLE "maintenance_templates_rels" ADD COLUMN "subscriber_groups_id" integer;
  ALTER TABLE "maintenance_templates_rels" ADD COLUMN "subscribers_id" integer;
  ALTER TABLE "notifications" ADD COLUMN "audience" "enum_notifications_audience" DEFAULT 'all';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "subscriber_groups_id" integer;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subscribers_rels" ADD CONSTRAINT "subscribers_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subscribers_rels" ADD CONSTRAINT "subscribers_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "notifications_rels_order_idx" ON "notifications_rels" USING btree ("order");
  CREATE INDEX "notifications_rels_parent_idx" ON "notifications_rels" USING btree ("parent_id");
  CREATE INDEX "notifications_rels_path_idx" ON "notifications_rels" USING btree ("path");
  CREATE INDEX "notifications_rels_subscriber_groups_id_idx" ON "notifications_rels" USING btree ("subscriber_groups_id");
  CREATE INDEX "notifications_rels_subscribers_id_idx" ON "notifications_rels" USING btree ("subscribers_id");
  CREATE INDEX "subscribers_rels_order_idx" ON "subscribers_rels" USING btree ("order");
  CREATE INDEX "subscribers_rels_parent_idx" ON "subscribers_rels" USING btree ("parent_id");
  CREATE INDEX "subscribers_rels_path_idx" ON "subscribers_rels" USING btree ("path");
  CREATE INDEX "subscribers_rels_subscriber_groups_id_idx" ON "subscribers_rels" USING btree ("subscriber_groups_id");
  CREATE UNIQUE INDEX "subscriber_groups_name_idx" ON "subscriber_groups" USING btree ("name");
  CREATE INDEX "subscriber_groups_updated_at_idx" ON "subscriber_groups" USING btree ("updated_at");
  CREATE INDEX "subscriber_groups_created_at_idx" ON "subscriber_groups" USING btree ("created_at");
  ALTER TABLE "incidents_rels" ADD CONSTRAINT "incidents_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "incidents_rels" ADD CONSTRAINT "incidents_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maintenances_rels" ADD CONSTRAINT "maintenances_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maintenances_rels" ADD CONSTRAINT "maintenances_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "incident_templates_rels" ADD CONSTRAINT "incident_templates_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "incident_templates_rels" ADD CONSTRAINT "incident_templates_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maintenance_templates_rels" ADD CONSTRAINT "maintenance_templates_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maintenance_templates_rels" ADD CONSTRAINT "maintenance_templates_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subscriber_groups_fk" FOREIGN KEY ("subscriber_groups_id") REFERENCES "public"."subscriber_groups"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "incidents_rels_subscriber_groups_id_idx" ON "incidents_rels" USING btree ("subscriber_groups_id");
  CREATE INDEX "incidents_rels_subscribers_id_idx" ON "incidents_rels" USING btree ("subscribers_id");
  CREATE INDEX "maintenances_rels_subscriber_groups_id_idx" ON "maintenances_rels" USING btree ("subscriber_groups_id");
  CREATE INDEX "maintenances_rels_subscribers_id_idx" ON "maintenances_rels" USING btree ("subscribers_id");
  CREATE INDEX "incident_templates_rels_subscriber_groups_id_idx" ON "incident_templates_rels" USING btree ("subscriber_groups_id");
  CREATE INDEX "incident_templates_rels_subscribers_id_idx" ON "incident_templates_rels" USING btree ("subscribers_id");
  CREATE INDEX "maintenance_templates_rels_subscriber_groups_id_idx" ON "maintenance_templates_rels" USING btree ("subscriber_groups_id");
  CREATE INDEX "maintenance_templates_rels_subscribers_id_idx" ON "maintenance_templates_rels" USING btree ("subscribers_id");
  CREATE INDEX "payload_locked_documents_rels_subscriber_groups_id_idx" ON "payload_locked_documents_rels" USING btree ("subscriber_groups_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "notifications_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "subscribers_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "subscriber_groups" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "notifications_rels" CASCADE;
  DROP TABLE "subscribers_rels" CASCADE;
  DROP TABLE "subscriber_groups" CASCADE;
  ALTER TABLE "incidents_rels" DROP CONSTRAINT "incidents_rels_subscriber_groups_fk";
  
  ALTER TABLE "incidents_rels" DROP CONSTRAINT "incidents_rels_subscribers_fk";
  
  ALTER TABLE "maintenances_rels" DROP CONSTRAINT "maintenances_rels_subscriber_groups_fk";
  
  ALTER TABLE "maintenances_rels" DROP CONSTRAINT "maintenances_rels_subscribers_fk";
  
  ALTER TABLE "incident_templates_rels" DROP CONSTRAINT "incident_templates_rels_subscriber_groups_fk";
  
  ALTER TABLE "incident_templates_rels" DROP CONSTRAINT "incident_templates_rels_subscribers_fk";
  
  ALTER TABLE "maintenance_templates_rels" DROP CONSTRAINT "maintenance_templates_rels_subscriber_groups_fk";
  
  ALTER TABLE "maintenance_templates_rels" DROP CONSTRAINT "maintenance_templates_rels_subscribers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_subscriber_groups_fk";
  
  DROP INDEX "incidents_rels_subscriber_groups_id_idx";
  DROP INDEX "incidents_rels_subscribers_id_idx";
  DROP INDEX "maintenances_rels_subscriber_groups_id_idx";
  DROP INDEX "maintenances_rels_subscribers_id_idx";
  DROP INDEX "incident_templates_rels_subscriber_groups_id_idx";
  DROP INDEX "incident_templates_rels_subscribers_id_idx";
  DROP INDEX "maintenance_templates_rels_subscriber_groups_id_idx";
  DROP INDEX "maintenance_templates_rels_subscribers_id_idx";
  DROP INDEX "payload_locked_documents_rels_subscriber_groups_id_idx";
  ALTER TABLE "incidents" DROP COLUMN "audience";
  ALTER TABLE "incidents_rels" DROP COLUMN "subscriber_groups_id";
  ALTER TABLE "incidents_rels" DROP COLUMN "subscribers_id";
  ALTER TABLE "maintenances" DROP COLUMN "audience";
  ALTER TABLE "maintenances_rels" DROP COLUMN "subscriber_groups_id";
  ALTER TABLE "maintenances_rels" DROP COLUMN "subscribers_id";
  ALTER TABLE "incident_templates" DROP COLUMN "audience";
  ALTER TABLE "incident_templates_rels" DROP COLUMN "subscriber_groups_id";
  ALTER TABLE "incident_templates_rels" DROP COLUMN "subscribers_id";
  ALTER TABLE "maintenance_templates" DROP COLUMN "audience";
  ALTER TABLE "maintenance_templates_rels" DROP COLUMN "subscriber_groups_id";
  ALTER TABLE "maintenance_templates_rels" DROP COLUMN "subscribers_id";
  ALTER TABLE "notifications" DROP COLUMN "audience";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "subscriber_groups_id";
  DROP TYPE "public"."enum_incidents_audience";
  DROP TYPE "public"."enum_maintenances_audience";
  DROP TYPE "public"."enum_incident_templates_audience";
  DROP TYPE "public"."enum_maintenance_templates_audience";
  DROP TYPE "public"."enum_notifications_audience";`)
}
