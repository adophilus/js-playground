import { DialogTrigger } from "@ui-sdk/react/dialog"
import type { Job } from "../api/db"
import { formatSalary, jobTypeLabel, postedAgo } from "../format"
import type { createDialogController } from "@ui-sdk/react/dialog"

export type JobDialogController = ReturnType<typeof createDialogController<Job>>

export function JobCard({ job, controller }: { job: Job; controller: JobDialogController }) {
  return (
    <DialogTrigger controller={controller} payload={job} data-name="job-card">
      {" "}
      <span data-slot="job-card-top">
        <span data-slot="job-company">{job.company.name}</span>
        {job.is_applied && <span data-slot="applied-pill">Applied</span>}
      </span>
      {" "}
      <span data-slot="job-title">{job.title}</span>
      {" "}
      <span data-slot="job-meta">
        {job.location} · {jobTypeLabel(job.type)}
        {job.remote ? " · Remote" : ""}
      </span>
      {" "}
      <span data-slot="job-card-bottom">
        <span data-slot="job-salary">{formatSalary(job.salary)}</span>
        <span data-slot="job-posted">{postedAgo(job.created_at)}</span>
      </span>
    </DialogTrigger>
  )
}
