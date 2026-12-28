import { ApolloServer } from "@apollo/server";
import { Context, Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { httpHandler } from "@cypriot/apollo-hono";
import { schema } from "./schema";
import { makeDb, runMigrations } from "./database";
import { seed } from "./seed";
import type { Kysely } from "kysely";
import type { Database } from "./database";
import type { User } from "./types";
import { getCookie } from "hono/cookie";

const db = makeDb();

await runMigrations(db);

const seedSummary = await seed(db);

if (seedSummary) {
  console.log(
    `Seeded ${seedSummary.companies} companies, ${seedSummary.jobs} jobs, ${seedSummary.users} users`,
  );
}

export type ApolloContext = {
  db: Kysely<Database>;
  user: User | null;
  honoCtx: Context;
};

const getSessionUser = async (c: Context): Promise<User | null> => {
  const sessionCookie = getCookie(c, "session");

  if (!sessionCookie) return null;

  const user = await db
    .with("_sessions", (db) =>
      db.selectFrom("sessions").selectAll().where("id", "=", sessionCookie),
    )
    .selectFrom(["users", "_sessions"])
    .selectAll("users")
    .whereRef("_sessions.user_id", "=", "users.id")
    .executeTakeFirst();

  if (!user) return null;

  return user;
};

export const createApolloContext = async (
  c: Context,
  db: Kysely<Database>,
): Promise<ApolloContext> => {
  const user = await getSessionUser(c);

  return { db, user, honoCtx: c };
};

const apolloServer = new ApolloServer({ schema });
await apolloServer.start();

const app = new Hono()
  .use(
    "*",
    cors({ origin: "http://localhost:5173", credentials: true }),
  )
  .post(
    "/graphql",
    httpHandler(apolloServer, {
      context: async ({ honoCtx }) => createApolloContext(honoCtx, db),
    }),
  )
  .get("/graphql", httpHandler(apolloServer));

const httpServer = serve({ fetch: app.fetch, port: 5000 }, (info) =>
  console.log(`Server running on ${info.address}:${info.port}`),
);

process
  .on("SIGINT", () => {
    httpServer.close();
    process.exit(0);
  })
  .on("SIGTERM", () => {
    httpServer.close((err) => {
      if (err) {
        console.error(err);
        process.exit(1);
      }
      process.exit(0);
    });
  });
