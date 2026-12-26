import type { Resolvers } from "../../types/resolver-types";

export default {
  Query: {
    me: () => ({
      id: "user-001",
    }),
  },
} satisfies Resolvers;
