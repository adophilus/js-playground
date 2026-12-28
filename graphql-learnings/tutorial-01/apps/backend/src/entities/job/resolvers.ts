import { randomUUID } from "node:crypto";
import type { Resolvers } from "../../types/resolver-types.ts";
import type { Company } from "../../types/index.ts";

export default {
  Job: {
    company: async (job, args, ctx) => {
      const company = await ctx.db
        .selectFrom("jobs")
        .where("jobs.id", "=", job.id)
        .innerJoin("companies", "companies.id", "jobs.company_id")
        .selectAll("companies")
        .executeTakeFirst();

      return company;
    },
    is_applied: async (job, args, ctx) => {
      if (!ctx.user) return false;

      const result = await ctx.db
        .selectFrom("job_applications")
        .selectAll()
        .where("job_id", "=", job.id)
        .where("candidate_id", "=", ctx.user.id)
        .executeTakeFirst();

      return !!result;
    },
  },
  Query: {
    searchJobs: async (root, args, ctx) =>
      ctx.db
        .selectFrom("jobs")
        .selectAll()
        .where((eb) =>
          eb.or([
            eb("title", "like", `%${args.input?.query ?? ""}%`),
            eb("location", "like", `%${args.input?.query ?? ""}%`),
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
            created_at: Math.floor(Date.now() / 1000),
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
          created_at: Math.floor(Date.now() / 1000),
        })
        .returningAll()
        .executeTakeFirst();
    },
    deleteJob: async (root, args, ctx) => {
      if (!args.input) return;
      if (ctx.user?.role !== "admin") throw new Error("Access denied");

      const res = await ctx.db
        .deleteFrom("jobs")
        .where("id", "=", args.input.id)
        .returningAll()
        .executeTakeFirst();

      return !!res;
    },
    applyForJob: async (root, args, ctx) => {
      if (!args.input) return;
      if (!ctx.user) throw new Error("Must be signed in first");

      const res = await ctx.db
        .insertInto("job_applications")
        .values((eb) => ({
          id: randomUUID(),
          job_id: eb
            .selectFrom("jobs")
            .where("jobs.id", "=", args.input!.id)
            .select("jobs.id"),
          candidate_id: ctx.user!.id,
          created_at: Math.floor(Date.now() / 1000),
        }))
        .returningAll()
        .executeTakeFirst();

      return !!res;
    },
    cancelJobApplication: async (root, args, ctx) => {
      if (!args.input) return;
      if (!ctx.user) throw new Error("Must be signed in first");

      const res = await ctx.db
        .deleteFrom("job_applications")
        .where("candidate_id", "=", ctx.user!.id)
        .where("job_id", "=", args.input!.id)
        .executeTakeFirst();

      return !!res;
    },
  },
} satisfies Resolvers;
