import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// The OIDC plugin stores the provider's subject identifier in users.sub.
// Without the column every users query fails once OIDC_* is configured.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "sub" varchar;
   CREATE INDEX IF NOT EXISTS "users_sub_idx" ON "users" USING btree ("sub");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX IF EXISTS "users_sub_idx";
   ALTER TABLE "users" DROP COLUMN IF EXISTS "sub";`)
}
