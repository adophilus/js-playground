import { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("job_applications")
    .addColumn("id", "text", (col) => col.primaryKey().notNull())
    .addColumn("job_id", "text", (col) => col.notNull())
    .addColumn("candidate_id", "text", (col) => col.notNull())
    .addColumn("created_at", "integer", (col) => col.notNull())
    .addColumn("updated_at", "integer")
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("job_applications").execute();
}
