import { GraphQLClient } from "graphql-request"
import { useFragment } from "../gql/fragment-masking"
import {
  ApplyForJobDocument,
  CancelJobApplicationDocument,
  CreateJobDocument,
  JobFieldsFragmentDoc,
  MeDocument,
  SearchJobsDocument,
  SigninDocument,
  SignoutDocument,
  SignupDocument,
  type MeQuery,
} from "../gql/graphql"
import type { Job } from "./db"
import type { SearchJobsQuery, SearchJobsQueryVariables } from "../gql/graphql"

// The backend sets a `session` cookie; without credentials it never round-trips.
const client = new GraphQLClient("http://localhost:5000/graphql", {
  credentials: "include",
})

const toJob = (masked: SearchJobsQuery["searchJobs"][number]): Job =>
  useFragment(JobFieldsFragmentDoc, masked)

export interface SearchJobsInput {
  query?: string
}

export async function searchJobs(input?: SearchJobsInput): Promise<Job[]> {
  const query = input?.query?.trim() ?? ""
  const variables: SearchJobsQueryVariables = query ? { input: { query } } : {}
  const data = await client.request(SearchJobsDocument, variables)
  return data.searchJobs.map(toJob)
}

export async function applyForJob(id: string): Promise<boolean> {
  const data = await client.request(ApplyForJobDocument, { id })
  return data.applyForJob
}

export async function cancelJobApplication(id: string): Promise<boolean> {
  const data = await client.request(CancelJobApplicationDocument, { id })
  return data.cancelJobApplication
}

export type User = NonNullable<MeQuery["me"]>

export interface AuthInput {
  email: string
  password: string
}

export interface SignUpInput extends AuthInput {
  name: string
  role: "user" | "admin"
}

export interface CreateJobInput {
  title: string
  company_name: string
  location: string
  description: string
  type: Job["type"]
  remote: boolean
  salary: number
}

export async function me(): Promise<User | null> {
  const data = await client.request(MeDocument)
  return data.me
}

export async function signUp(input: SignUpInput): Promise<User> {
  const data = await client.request(SignupDocument, { input })
  return data.signup
}

export async function signIn(input: AuthInput): Promise<User> {
  const data = await client.request(SigninDocument, { input })
  return data.signin
}

export async function signOut(): Promise<boolean> {
  const data = await client.request(SignoutDocument)
  return data.signout
}

export async function createJob(input: CreateJobInput): Promise<Job> {
  const data = await client.request(CreateJobDocument, { input })
  return toJob(data.createJob)
}
