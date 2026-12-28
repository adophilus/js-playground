import type { CodegenConfig } from "@graphql-codegen/cli";

export default {
  schema: "./src/**/*.graphql",
  generates: {
    "./src/types/resolver-types.ts": {
      plugins: ["typescript", "typescript-resolvers"],
      config: {
        enumsAsTypes: true,
        defaultMapper: "Partial<{T}>",
        contextType: "../index#ApolloContext",
        useTypeImports: true,
      },
    },
  },
} satisfies CodegenConfig;
