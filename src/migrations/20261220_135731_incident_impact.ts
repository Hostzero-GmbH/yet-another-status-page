import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Incident impact: the status an open incident gives its affected services.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_incidents_impact" AS ENUM('degraded', 'partial', 'major');
  CREATE TYPE "public"."enum_incident_templates_impact" AS ENUM('degraded', 'partial', 'major');
  ALTER TABLE "incidents" ADD COLUMN "impact" "enum_incidents_impact";
  ALTER TABLE "incident_templates" ADD COLUMN "impact" "enum_incident_templates_impact";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "incidents" DROP COLUMN "impact";
  ALTER TABLE "incident_templates" DROP COLUMN "impact";
  DROP TYPE "public"."enum_incidents_impact";
  DROP TYPE "public"."enum_incident_templates_impact";`)
}
