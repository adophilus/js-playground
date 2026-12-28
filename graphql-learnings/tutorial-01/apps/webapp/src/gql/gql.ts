/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment JobFields on Job {\n    id\n    title\n    company {\n      id\n      name\n    }\n    location\n    description\n    type\n    remote\n    salary\n    created_at\n    is_applied\n  }\n": typeof types.JobFieldsFragmentDoc,
    "\n  query SearchJobs($input: SearchJobs) {\n    searchJobs(input: $input) {\n      ...JobFields\n    }\n  }\n  \n": typeof types.SearchJobsDocument,
    "\n  mutation ApplyForJob($id: ID!) {\n    applyForJob(input: { id: $id })\n  }\n": typeof types.ApplyForJobDocument,
    "\n  mutation CancelJobApplication($id: ID!) {\n    cancelJobApplication(input: { id: $id })\n  }\n": typeof types.CancelJobApplicationDocument,
    "\n  mutation CreateJob($input: CreateJobInput!) {\n    createJob(input: $input) {\n      ...JobFields\n    }\n  }\n  \n": typeof types.CreateJobDocument,
    "\n  query Me {\n    me {\n      id\n      email\n      name\n      role\n    }\n  }\n": typeof types.MeDocument,
    "\n  mutation Signup($input: SignupInput!) {\n    signup(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n": typeof types.SignupDocument,
    "\n  mutation Signin($input: SigninInput!) {\n    signin(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n": typeof types.SigninDocument,
    "\n  mutation Signout {\n    signout\n  }\n": typeof types.SignoutDocument,
};
const documents: Documents = {
    "\n  fragment JobFields on Job {\n    id\n    title\n    company {\n      id\n      name\n    }\n    location\n    description\n    type\n    remote\n    salary\n    created_at\n    is_applied\n  }\n": types.JobFieldsFragmentDoc,
    "\n  query SearchJobs($input: SearchJobs) {\n    searchJobs(input: $input) {\n      ...JobFields\n    }\n  }\n  \n": types.SearchJobsDocument,
    "\n  mutation ApplyForJob($id: ID!) {\n    applyForJob(input: { id: $id })\n  }\n": types.ApplyForJobDocument,
    "\n  mutation CancelJobApplication($id: ID!) {\n    cancelJobApplication(input: { id: $id })\n  }\n": types.CancelJobApplicationDocument,
    "\n  mutation CreateJob($input: CreateJobInput!) {\n    createJob(input: $input) {\n      ...JobFields\n    }\n  }\n  \n": types.CreateJobDocument,
    "\n  query Me {\n    me {\n      id\n      email\n      name\n      role\n    }\n  }\n": types.MeDocument,
    "\n  mutation Signup($input: SignupInput!) {\n    signup(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n": types.SignupDocument,
    "\n  mutation Signin($input: SigninInput!) {\n    signin(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n": types.SigninDocument,
    "\n  mutation Signout {\n    signout\n  }\n": types.SignoutDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment JobFields on Job {\n    id\n    title\n    company {\n      id\n      name\n    }\n    location\n    description\n    type\n    remote\n    salary\n    created_at\n    is_applied\n  }\n"): (typeof documents)["\n  fragment JobFields on Job {\n    id\n    title\n    company {\n      id\n      name\n    }\n    location\n    description\n    type\n    remote\n    salary\n    created_at\n    is_applied\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SearchJobs($input: SearchJobs) {\n    searchJobs(input: $input) {\n      ...JobFields\n    }\n  }\n  \n"): (typeof documents)["\n  query SearchJobs($input: SearchJobs) {\n    searchJobs(input: $input) {\n      ...JobFields\n    }\n  }\n  \n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ApplyForJob($id: ID!) {\n    applyForJob(input: { id: $id })\n  }\n"): (typeof documents)["\n  mutation ApplyForJob($id: ID!) {\n    applyForJob(input: { id: $id })\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelJobApplication($id: ID!) {\n    cancelJobApplication(input: { id: $id })\n  }\n"): (typeof documents)["\n  mutation CancelJobApplication($id: ID!) {\n    cancelJobApplication(input: { id: $id })\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateJob($input: CreateJobInput!) {\n    createJob(input: $input) {\n      ...JobFields\n    }\n  }\n  \n"): (typeof documents)["\n  mutation CreateJob($input: CreateJobInput!) {\n    createJob(input: $input) {\n      ...JobFields\n    }\n  }\n  \n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Me {\n    me {\n      id\n      email\n      name\n      role\n    }\n  }\n"): (typeof documents)["\n  query Me {\n    me {\n      id\n      email\n      name\n      role\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Signup($input: SignupInput!) {\n    signup(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n"): (typeof documents)["\n  mutation Signup($input: SignupInput!) {\n    signup(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Signin($input: SigninInput!) {\n    signin(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n"): (typeof documents)["\n  mutation Signin($input: SigninInput!) {\n    signin(input: $input) {\n      id\n      email\n      name\n      role\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Signout {\n    signout\n  }\n"): (typeof documents)["\n  mutation Signout {\n    signout\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;