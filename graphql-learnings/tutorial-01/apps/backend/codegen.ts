import type { CodegenConfig } from "@graphql-codegen/cli";

export default {
  schema: "./src/**/*.graphql",
  generates: {
    "./src/types/resolver-types.ts": {
      plugins: ["typescript", "typescript-resolvers"],
      config: {
        enumsAsTypes: true,
        // defaultMapper: "Partial<{T}>",
        mappers: {
          User: "./index#User as DbUser",
          Job: "./index#Job as DbJob",
          Company: "./index#Company as DbCompany",
        },
        contextType: "../index#ApolloContext",
        useTypeImports: true,
      },
    },
  },
} satisfies CodegenConfig;
