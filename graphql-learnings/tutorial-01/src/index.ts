import { ApolloServer } from "@apollo/server";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { httpHandler } from "@cypriot/apollo-hono";
import { schema } from "./schema";

const apolloServer = new ApolloServer({ schema });
await apolloServer.start();

const app = new Hono()
  .post("/graphql", httpHandler(apolloServer))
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
