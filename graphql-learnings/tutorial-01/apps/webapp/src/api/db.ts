import type { JobFieldsFragment } from "../gql/graphql"

export type JobType = JobFieldsFragment["type"]

export type Job = Omit<JobFieldsFragment, " $fragmentName">
