import { deleteCookie, setCookie } from "hono/cookie";
import type { Resolvers } from "../../types/resolver-types";
import { randomUUID } from "node:crypto";

export default {
  User: {
    applied_jobs: async (user, args, ctx) =>
      ctx.db
        .selectFrom("jobs")
        .innerJoin("job_applications", "job_applications.id", "jobs.id")
        .where("job_applications.candidate_id", "=", user.id)
        .selectAll("jobs")
        .execute(),
    owned_jobs: async (user, args, ctx) => {
      if (ctx.user?.role !== "admin") return [];

      return ctx.db.selectFrom("jobs").selectAll().execute();
    },
  },
  Query: {
    me: (root, args, ctx) => ctx.user,
  },
  Mutation: {
    signup: async (root, args, ctx) => {
      if (!args.input) return;

      console.log("signup: args:", args);

      const payload = {
        ...args.input,
        id: randomUUID(),
        created_at: Math.floor(Date.now() / 1000),
        role: args.input.role as "user" | "admin",
      };

      const result = await ctx.db
        .insertInto("users")
        .values(payload)
        .onConflict((eb) => eb.doNothing())
        .returningAll()
        .executeTakeFirst();

      console.log(result);

      return result;
    },
    signin: async (root, args, ctx) => {
      if (!args.input) return;

      console.log("signin: args:", args);

      const user = await ctx.db
        .selectFrom("users")
        .selectAll()
        .where("email", "=", args.input.email)
        .executeTakeFirst();

      if (!user) throw new Error("User not found");

      const sessionCreatedAt = Date.now() / 1000;
      const sessionExpiresAt = sessionCreatedAt + 3600 * 12;

      const session = await ctx.db
        .insertInto("sessions")
        .values({
          id: randomUUID(),
          user_id: user.id,
          created_at: sessionCreatedAt,
          expires_at: sessionExpiresAt,
        })
        .returningAll()
        .executeTakeFirstOrThrow(() => new Error("Failed to create session"));

      setCookie(ctx.honoCtx, "session", session.id, { httpOnly: true });

      return user;
    },
    signout: (root, args, ctx) => deleteCookie(ctx.honoCtx, "session"),
  },
} satisfies Resolvers;
