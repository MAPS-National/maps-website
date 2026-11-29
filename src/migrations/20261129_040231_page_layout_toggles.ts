import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "show_table_of_contents" boolean DEFAULT false;
  ALTER TABLE "pages" ADD COLUMN "narrow_layout" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_show_table_of_contents" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_narrow_layout" boolean DEFAULT false;`)

  // Backfill: these flags replace hardcoded slug lists in the page template.
  // Keep the TOC on the two pages that showed one, and the reading column on the
  // two pages that had it. The latest version row is updated too, so the admin
  // shows the same values and the next save doesn't flip them back off.
  await db.execute(sql`
   UPDATE "pages" SET "show_table_of_contents" = true
    WHERE "slug" IN ('join', 'programs/career-support');
  UPDATE "pages" SET "narrow_layout" = true
    WHERE "slug" IN ('about-us/mission', 'donate');
  UPDATE "_pages_v" SET "version_show_table_of_contents" = true
    WHERE "latest" = true AND "version_slug" IN ('join', 'programs/career-support');
  UPDATE "_pages_v" SET "version_narrow_layout" = true
    WHERE "latest" = true AND "version_slug" IN ('about-us/mission', 'donate');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "show_table_of_contents";
  ALTER TABLE "pages" DROP COLUMN "narrow_layout";
  ALTER TABLE "_pages_v" DROP COLUMN "version_show_table_of_contents";
  ALTER TABLE "_pages_v" DROP COLUMN "version_narrow_layout";`)
}
