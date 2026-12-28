import { useState, type FormEvent } from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
} from "@ui-sdk/react/number-input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { Textarea } from "@ui-sdk/react/textarea"
import { useCreateJob } from "../api/hooks"
import type { CreateJobInput } from "../api/client"
import type { JobType } from "../api/db"
import { jobTypeLabel } from "../format"

const typeItems: { value: JobType; label: string }[] = (
  ["full_time", "part_time", "internship"] as const
).map((value) => ({ value, label: jobTypeLabel(value) }))

export function PostJobDialog() {
  const [open, setOpen] = useState(false)
  const createJob = useCreateJob()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    createJob.mutate(
      {
        title: String(data.get("title")),
        company_name: String(data.get("company_name")),
        location: String(data.get("location")),
        description: String(data.get("description")),
        type: (data.get("type") ?? "full_time") as CreateJobInput["type"],
        remote: data.get("remote") === "on",
        salary: Number(data.get("salary")),
      },
      { onSuccess: () => setOpen(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Post a job</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>New opening</DialogTitle>
        <DialogDescription>
          Describe the role and it goes live on the board.
        </DialogDescription>
        <form data-slot="dialog-form" onSubmit={submit}>
          <Field name="title">
            <FieldLabel>Job title</FieldLabel>
            <Input required />
          </Field>
          <Field name="company_name">
            <FieldLabel>Company</FieldLabel>
            <Input required />
          </Field>
          <div data-slot="field-row">
            <Field name="location">
              <FieldLabel>Location</FieldLabel>
              <Input required />
            </Field>
            <Field name="type">
              <FieldLabel>Job type</FieldLabel>
              <Select items={typeItems} defaultValue="full_time">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {typeItems.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                      <SelectItemIndicator />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div data-slot="field-row">
            <Field data-variant="row">
              <FieldLabel>Remote</FieldLabel>
              <Switch name="remote">
                <SwitchThumb />
              </Switch>
            </Field>
            <Field>
              <FieldLabel>Salary</FieldLabel>
              <NumberInput
                name="salary"
                required
                min={0}
                step={1000}
                format={{
                  style: "currency",
                  currency: "USD",
                  maximumFractionDigits: 0,
                }}
              >
                <NumberInputGroup>
                  <NumberInputControl />
                </NumberInputGroup>
              </NumberInput>
            </Field>
          </div>
          <Field name="description">
            <FieldLabel>Description</FieldLabel>
            <Textarea required rows={4} />
          </Field>
          {createJob.isError && (
            <p data-slot="form-error" role="alert">
              Grove couldn't post that job. Try again.
            </p>
          )}
          <div data-slot="dialog-actions">
            <Button type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" data-agent-confirm="Creates a new job posting">
              Publish
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
