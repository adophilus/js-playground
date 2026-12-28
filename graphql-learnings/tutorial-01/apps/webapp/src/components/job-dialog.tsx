import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog"
import { Toggle } from "@ui-sdk/react/toggle"
import { useApplyForJob, useCancelJobApplication } from "../api/hooks"
import type { Job } from "../api/db"
import { formatSalary, jobTypeLabel, postedAgo } from "../format"
import type { JobDialogController } from "./job-card"

export function JobDialog({ controller, jobs }: { controller: JobDialogController; jobs: Job[] }) {
  const apply = useApplyForJob()
  const cancel = useCancelJobApplication()
  return (
    <Dialog controller={controller}>
      <DialogBackdrop />
      <DialogContent<Job> keepMounted>
        {(state) => {
          const selected = state.payload
          const job = selected ? (jobs.find((j) => j.id === selected.id) ?? selected) : undefined
          if (!job) {
            return (
              <>
                <DialogTitle>Job details</DialogTitle>
                <DialogDescription>Choose a role to read the full description.</DialogDescription>
              </>
            )
          }
          return (
            <>
              <DialogTitle>{job.title}</DialogTitle>
              <DialogDescription>
                {job.company.name} · {job.location}
              </DialogDescription>
              <div data-slot="job-dialog-facts">
                <span data-slot="badge">{jobTypeLabel(job.type)}</span>
                {job.remote && <span data-slot="badge">Remote</span>}
                <span data-slot="job-dialog-salary">{formatSalary(job.salary)} a year</span>
                <span data-slot="job-posted">{postedAgo(job.created_at)}</span>
              </div>
              <p data-slot="job-dialog-text">{job.description}</p>
              <div data-slot="job-dialog-actions">
                <Toggle
                  pressed={job.is_applied}
                  onPressedChange={(pressed) =>
                    pressed ? apply.mutate(job.id) : cancel.mutate(job.id)
                  }
                  data-agent-confirm="Sends your application for this job"
                >
                  Apply
                </Toggle>
                <DialogClose>Close</DialogClose>
              </div>
            </>
          )
        }}
      </DialogContent>
    </Dialog>
  )
}
