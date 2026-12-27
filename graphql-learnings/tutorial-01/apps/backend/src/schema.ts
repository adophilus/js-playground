import { makeExecutableSchema } from "@graphql-tools/schema";
import {
  resolvers as userResolvers,
  typeDefs as userTypeDefs,
} from "./entities/user";
import {
  resolvers as jobResolvers,
  typeDefs as jobTypeDefs,
} from "./entities/job";
import {
  resolvers as companyResolvers,
  typeDefs as companyTypeDefs,
} from "./entities/company";
import {
  resolvers as scalarResolvers,
  typeDefs as scalarTypeDefs,
} from "./entities/scalars";

export const schema = makeExecutableSchema({
  resolvers: [scalarResolvers, userResolvers, jobResolvers, companyResolvers],
  typeDefs: [scalarTypeDefs, userTypeDefs, jobTypeDefs, companyTypeDefs],
});
