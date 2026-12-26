import type { Resolvers } from "../../types/resolver-types";

export default {
  Query: {
    me: (_root, _args, context) => context.user,
  },
} satisfies Resolvers;
