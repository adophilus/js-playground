import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query"
import {
  applyForJob,
  cancelJobApplication,
  createJob,
  me,
  searchJobs,
  signIn,
  signOut,
  signUp,
  type AuthInput,
  type CreateJobInput,
  type SearchJobsInput,
  type SignUpInput,
  type User,
} from "./client"

export function useSearchJobs(input?: SearchJobsInput) {
  return useQuery({
    queryKey: ["jobs", input?.query ?? ""],
    queryFn: () => searchJobs(input),
    placeholderData: keepPreviousData,
  })
}

export function useApplyForJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: applyForJob,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  })
}

export function useCancelJobApplication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelJobApplication,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  })
}

export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: me })
}

export function useSignUp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SignUpInput) => signUp(input),
    onSuccess: (user: User) => queryClient.setQueryData(["me"], user),
  })
}

export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AuthInput) => signIn(input),
    onSuccess: (user: User) => queryClient.setQueryData(["me"], user),
  })
}

export function useSignOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => queryClient.setQueryData(["me"], null),
  })
}

export function useCreateJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateJobInput) => createJob(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  })
}
