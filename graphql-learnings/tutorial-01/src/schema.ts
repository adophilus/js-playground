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

export const schema = makeExecutableSchema({
  resolvers: [userResolvers, jobResolvers, companyResolvers],
  typeDefs: [userTypeDefs, jobTypeDefs, companyTypeDefs],
});
