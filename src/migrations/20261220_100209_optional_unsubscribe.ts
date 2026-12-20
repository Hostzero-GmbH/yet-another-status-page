import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Switches to leave the unsubscribe link out of emails, per subscriber and for all of them.
// Both default to true, so existing subscribers keep their link.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "subscribers" ADD COLUMN "allow_unsubscribe" boolean DEFAULT true;
  ALTER TABLE "email_settings" ADD COLUMN "unsubscribe_links" boolean DEFAULT true;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "subscribers" DROP COLUMN "allow_unsubscribe";
  ALTER TABLE "email_settings" DROP COLUMN "unsubscribe_links";`)
}
