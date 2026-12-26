import { randomUUID } from "node:crypto";
import type { Resolvers } from "../../types/resolver-types.ts";
import type { Company } from "../../types/index.ts";

export default {
  Query: {
    searchJobs: async (root, args, ctx) =>
      ctx.db
        .selectFrom("jobs")
        .where((eb) =>
          eb.or([
            eb("title", "ilike", `%${args.input?.query ?? ""}%`),
            eb("location", "ilike", `%${args.input?.query ?? ""}%`),
          ]),
        )
        .execute(),
  },
  Mutation: {
    createJob: async (root, args, ctx) => {
      if (ctx.user?.role !== "admin") throw new Error("Access denied");
      if (!args.input) return;

      const { company_name, ...restPayload } = args.input;

      let company: Company | null =
        (await ctx.db
          .selectFrom("companies")
          .selectAll()
          .where("name", "=", company_name)
          .executeTakeFirst()) ?? null;

      if (!company) {
        company = await ctx.db
          .insertInto("companies")
          .values({
            id: randomUUID(),
            name: company_name,
            created_at: Date.now() / 1000,
          })
          .returningAll()
          .executeTakeFirstOrThrow(() => new Error("Failed to create company"));
      }

      return ctx.db
        .insertInto("jobs")
        .values({
          ...restPayload,
          id: randomUUID(),
          remote: Number(args.input.remote),
          company_id: company.id,
          created_at: Date.now() / 1000,
        })
        .returningAll()
        .executeTakeFirst();
    },
  },
} satisfies Resolvers;
