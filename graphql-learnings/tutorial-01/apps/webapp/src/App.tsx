import { useState } from "react"
import { createDialogController } from "@ui-sdk/react/dialog"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import { useSearchJobs } from "./api/hooks"
import type { Job } from "./api/db"
import { AuthArea } from "./components/auth-area"
import { JobCard } from "./components/job-card"
import { JobDialog } from "./components/job-dialog"
import type { JobDialogController } from "./components/job-card"

export default function App() {
  const [query, setQuery] = useState("")
  const [dialog] = useState<JobDialogController>(() => createDialogController<Job>())
  const { data: jobs, isPending } = useSearchJobs({ query })

  return (
    <div data-slot="page">
      <header data-slot="site-header">
        <div data-slot="header-top">
          <p data-slot="site-kicker">Now hiring</p>
          <AuthArea />
        </div>
        <h1 data-slot="site-title">Grove</h1>
        <p data-slot="site-tagline">
          Handpicked roles at companies worth your Monday morning.
        </p>
        <Field name="search">
          <FieldLabel>Search jobs</FieldLabel>
          <Input
            type="search"
            placeholder="Title or city, like “Rust” or “Portland”"
            value={query}
            onValueChange={setQuery}
          />
        </Field>
      </header>
      <main data-slot="jobs-main">
        {isPending ? (
          <div data-slot="jobs-grid" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div data-slot="skeleton-card" key={i}>
                <span data-slot="skeleton" />
                <span data-slot="skeleton" />
                <span data-slot="skeleton" />
                <span data-slot="skeleton" />
              </div>
            ))}
          </div>
        ) : jobs && jobs.length > 0 ? (
          <div data-slot="jobs-grid">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} controller={dialog} />
            ))}
          </div>
        ) : (
          <div data-slot="empty-state">
            <h2>No roles match</h2>
            <p>
              Nothing in the grove for “{query}”. Try a broader title, or a city
              like Portland or Austin.
            </p>
          </div>
        )}
      </main>
      <JobDialog controller={dialog} jobs={jobs ?? []} />
    </div>
  )
}
