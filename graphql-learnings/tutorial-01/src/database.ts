import { Kysely, SqliteDialect } from "kysely";
import { FileMigrationProvider, Migrator } from "kysely/migration";
import SQLite from "better-sqlite3";
import fs from "node:fs/promises";
import path from "node:path";

const MIGRATION_FOLDER = path.join(process.cwd(), "./migrations");

export type UsersTable = {
  id: string;
  name: string;
  created_at: number;
};

export type JobsTable = {
  id: string;
  title: string;
  created_at: number;
};

export type CompaniesTable = {
  id: string;
  name: string;
  created_at: number;
};

export type SessionsTable = {
  id: string;
  user_id: string;
  expires_at: number;
  created_at: number;
};

export type Database = {
  users: UsersTable;
  jobs: JobsTable;
  companies: CompaniesTable;
  sessions: SessionsTable;
};

const dialect = new SqliteDialect({
  database: new SQLite(":memory:"),
});

export const makeDb = () => new Kysely<Database>({ dialect });

export const runMigrations = async (db: Kysely<Database>) => {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: MIGRATION_FOLDER,
    }),
  });
  const resultSet = await migrator.migrateToLatest();
  if (resultSet.error) {
    console.warn("Sorry an error occurred!:", resultSet);
    return;
  }

  console.log("Ran migrations!");
};
