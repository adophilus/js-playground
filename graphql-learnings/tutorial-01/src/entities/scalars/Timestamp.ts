import { GraphQLScalarType, Kind } from "graphql";

const Timestamp = new GraphQLScalarType({
  name: "Timestamp",
  description: "Timestamp custom scalar type",
  serialize(value: unknown) {
    if (!(value instanceof Number)) return null;

    return Number(value);
  },

  parseValue(value: unknown) {
    if (typeof value !== "number") return null;
    return value;
  },

  parseLiteral(ast) {
    if (ast.kind === Kind.INT) return Number(ast.value);
    return null;
  },
});

export default Timestamp
