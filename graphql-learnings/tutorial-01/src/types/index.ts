import type { ColumnType } from "kysely";
import type { CompaniesTable, JobsTable, UsersTable } from "../database";

type NormailzeTimestamp<T> = T extends {
  created_at: unknown;
  updated_at: unknown;
}
  ? Omit<T, "created_at" | "updated_at"> & {
    created_at: number;
    updated_at?: number;
  }
  : T extends {
    created_at: unknown;
  }
  ? Omit<T, "created_at"> & { created_at: number }
  : T extends {
    updated_at: unknown;
  }
  ? Omit<T, "updated_at"> & { updated_at: number }
  : T;

export type User = NormailzeTimestamp<UsersTable>;
export type Job = NormailzeTimestamp<JobsTable>;
export type Company = NormailzeTimestamp<CompaniesTable>;
