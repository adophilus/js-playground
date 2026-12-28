import type { CodegenConfig } from "@graphql-codegen/cli"

const config: CodegenConfig = {
  schema: "../backend/src/**/*.graphql",
  documents: ["src/api/documents.ts"],
  generates: {
    "src/gql/": {
      preset: "client",
      config: {
        useTypeImports: true,
      },
    },
  },
}

export default config
