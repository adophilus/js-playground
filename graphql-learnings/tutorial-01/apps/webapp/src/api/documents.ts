import { gql } from "graphql-tag"

const jobFields = gql`
  fragment JobFields on Job {
    id
    title
    company {
      id
      name
    }
    location
    description
    type
    remote
    salary
    created_at
    is_applied
  }
`

export const SearchJobsDocument = gql`
  query SearchJobs($input: SearchJobs) {
    searchJobs(input: $input) {
      ...JobFields
    }
  }
  ${jobFields}
`

export const ApplyForJobDocument = gql`
  mutation ApplyForJob($id: ID!) {
    applyForJob(input: { id: $id })
  }
`

export const CancelJobApplicationDocument = gql`
  mutation CancelJobApplication($id: ID!) {
    cancelJobApplication(input: { id: $id })
  }
`

export const CreateJobDocument = gql`
  mutation CreateJob($input: CreateJobInput!) {
    createJob(input: $input) {
      ...JobFields
    }
  }
  ${jobFields}
`

export const MeDocument = gql`
  query Me {
    me {
      id
      email
      name
      role
    }
  }
`

export const SignupDocument = gql`
  mutation Signup($input: SignupInput!) {
    signup(input: $input) {
      id
      email
      name
      role
    }
  }
`

export const SigninDocument = gql`
  mutation Signin($input: SigninInput!) {
    signin(input: $input) {
      id
      email
      name
      role
    }
  }
`

export const SignoutDocument = gql`
  mutation Signout {
    signout
  }
`
