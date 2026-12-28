import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, test, vi } from "vitest"
import type { CreateJobInput, User } from "../api/client"
import { createJob, signIn } from "../api/client"
import App from "../App"

const state = vi.hoisted(() => ({ user: null as User | null }))

vi.mock("../api/client", () => {
  const day = 86_400_000
  const now = Date.now()
  const jobs = [
    {
      id: "job-01",
      title: "Senior Frontend Engineer",
      company: { id: "c-northwind", name: "Northwind Labs" },
      location: "Portland, Oregon",
      description: "Own the design system behind our mapping products.",
      type: "full_time",
      remote: false,
      salary: 145_000,
      created_at: Math.floor((now - 12 * day) / 1000),
      is_applied: false,
    },
    {
      id: "job-02",
      title: "Data Platform Intern",
      company: { id: "c-verdant", name: "Verdant Analytics" },
      location: "Seattle, Washington",
      description: "Turn raw forest-sensor data into decisions.",
      type: "internship",
      remote: false,
      salary: 62_000,
      created_at: Math.floor((now - 3 * day) / 1000),
      is_applied: true,
    },
  ]
  return {
    searchJobs: async (input?: { query?: string }) => {
      // a GraphQL response always hands back fresh objects
      const fresh = () => jobs.map((job) => ({ ...job, company: { ...job.company } }))
      const query = input?.query?.trim().toLowerCase() ?? ""
      if (!query) return fresh()
      return fresh().filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.location.toLowerCase().includes(query),
      )
    },
    applyForJob: async (id: string) => {
      const job = jobs.find((entry) => entry.id === id)
      if (job) job.is_applied = true
      return true
    },
    cancelJobApplication: async (id: string) => {
      const job = jobs.find((entry) => entry.id === id)
      if (job) job.is_applied = false
      return true
    },
    me: async () => state.user,
    signIn: vi.fn(async (input: { email: string; password: string }) => ({
      id: "u-wren",
      email: input.email,
      name: "Wren Takahashi",
      role: "user",
    })),
    signUp: vi.fn(async (input: { email: string; name: string; role: string }) => ({
      id: "u-new",
      email: input.email,
      name: input.name,
      role: input.role,
    })),
    signOut: async () => {
      state.user = null
      return true
    },
    createJob: vi.fn(async (input: CreateJobInput) => {
      const job = {
        id: `job-${jobs.length + 1}`,
        title: input.title,
        company: { id: `c-${input.company_name}`, name: input.company_name },
        location: input.location,
        description: input.description,
        type: input.type,
        remote: input.remote,
        salary: input.salary,
        created_at: Math.floor(Date.now() / 1000),
        is_applied: false,
      }
      jobs.push(job)
      return { ...job, company: { ...job.company } }
    }),
  }
})

let approve = false
const agent = createAgent({ allow: (step) => !step.confirm || approve })

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  )
}

// every component the bridge can see must have a name; returns the labels
function namedLabels() {
  const components = agent
    .snapshot()
    .filter(
      (entry) =>
        !entry.offPage &&
        entry.component !== "more" &&
        entry.component !== "closed",
    )
  for (const entry of components) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  }
  return components.map((entry) => entry.label)
}

const expectLabels = (labels: (string | undefined)[], wanted: string[]) => {
  for (const label of wanted) {
    expect(labels, `${label} is missing from the snapshot`).toContain(label)
  }
}

test("an agent can find and change every control", async () => {
  approve = false
  state.user = null
  renderApp()
  await screen.findByRole("button", { name: /Senior Frontend Engineer/ })

  expectLabels(namedLabels(), ["Search jobs", "Sign in"])

  // a closed multi-trigger dialog is named by its first card's text;
  // filter to one card first so the label is unambiguous
  await agent.act({
    steps: [{ ref: "Search jobs", action: "setValue", args: ["portland"] }],
  })
  const dialogCard = screen.getByRole("button", { name: /Senior Frontend Engineer/ })
  const drive = await agent.act({
    steps: [{ ref: dialogCard.textContent ?? "", action: "press" }],
  })
  expect(drive.ok, drive.error?.message).toBe(true)
  expect(
    (screen.getByLabelText("Search jobs") as HTMLInputElement).value,
  ).toBe("portland")

  const apply = { steps: [{ ref: "Apply", action: "setPressed", args: [true] }] }

  const refused = await agent.act(apply)
  expect(refused.ok, "the send action must need a person").toBe(false)

  approve = true
  const allowed = await agent.act(apply)
  expect(allowed.ok, allowed.error?.message).toBe(true)

  const dialog = screen.getByRole("dialog")
  await waitFor(
    () =>
      expect(
        within(dialog).getByRole("button", { name: "Apply" }).getAttribute(
          "aria-pressed",
        ),
      ).toBe("true"),
    { timeout: 2500 },
  )
  const card = screen.getByRole("button", { name: /Senior Frontend Engineer/ })
  await waitFor(
    () => expect(within(card).queryByText("Applied")).not.toBeNull(),
    { timeout: 2500 },
  )
})

test("the sign-in dialog names its controls in both modes", async () => {
  state.user = null
  renderApp()
  await screen.findByRole("button", { name: /Senior Frontend Engineer/ })

  expect(
    (await agent.act({ steps: [{ ref: "Sign in", action: "press" }] })).ok,
  ).toBe(true)
  expectLabels(namedLabels(), [
    "Email",
    "Password",
    "Continue",
    "Cancel",
    "Create an account",
  ])

  expect(
    (await agent.act({
      steps: [{ ref: "Create an account", action: "press" }],
    })).ok,
  ).toBe(true)
  expectLabels(namedLabels(), [
    "Name",
    "Email",
    "Password",
    "Role",
    "Create account",
    "I already have an account",
  ])

  expect(
    (await agent.act({
      steps: [{ ref: "Role", action: "setValue", args: ["Admin"] }],
    })).ok,
  ).toBe(true)

  // complete a sign-in through the bridge and land back on the board
  const steps = [
    { ref: "I already have an account", action: "press" },
    { ref: "Email", action: "setValue", args: ["wren@example.com"] },
    { ref: "Password", action: "setValue", args: ["mossy-hollow"] },
    { ref: "Continue", action: "press" },
  ]
  const result = await agent.act({ steps })
  expect(result.ok, result.error?.message).toBe(true)

  expect(signIn).toHaveBeenCalledWith({
    email: "wren@example.com",
    password: "mossy-hollow",
  })
  await screen.findByText("Wren Takahashi")
  expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy()
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
})

test("an admin can post a job and the posting reaches the board", async () => {
  approve = false
  state.user = {
    id: "u-fen",
    email: "fen@grove.dev",
    name: "Fen Oakes",
    role: "admin",
  }
  renderApp()
  await screen.findByRole("button", { name: "Post a job" })
  expectLabels(namedLabels(), ["Sign out", "Post a job"])

  expect(
    (await agent.act({ steps: [{ ref: "Post a job", action: "press" }] })).ok,
  ).toBe(true)
  expect(screen.getByRole("dialog")).toBeTruthy()
  expectLabels(namedLabels(), [
    "Job title",
    "Company",
    "Location",
    "Job type",
    "Remote",
    "Salary",
    "Description",
    "Publish",
  ])

  const fill = await agent.act({
    steps: [
      { ref: "Job title", action: "setValue", args: ["Forest Ops Lead"] },
      { ref: "Company", action: "setValue", args: ["Canopy Works"] },
      { ref: "Location", action: "setValue", args: ["Portland, Oregon"] },
      { ref: "Job type", action: "setValue", args: ["Part-time"] },
      { ref: "Remote", action: "setChecked", args: [true] },
      { ref: "Salary", action: "setValue", args: [98_000] },
      {
        ref: "Description",
        action: "setValue",
        args: ["Keep the trails and the team in shape."],
      },
    ],
  })
  expect(fill.ok, fill.error?.message).toBe(true)

  const publish = { steps: [{ ref: "Publish", action: "press" }] }
  const refused = await agent.act(publish)
  expect(refused.ok, "posting a job must need a person").toBe(false)

  approve = true
  const allowed = await agent.act(publish)
  expect(allowed.ok, allowed.error?.message).toBe(true)

  expect(createJob).toHaveBeenCalledWith({
    title: "Forest Ops Lead",
    company_name: "Canopy Works",
    location: "Portland, Oregon",
    description: "Keep the trails and the team in shape.",
    type: "part_time",
    remote: true,
    salary: 98_000,
  })

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), {
    timeout: 2500,
  })
  // cache invalidation brings the new posting onto the board
  await screen.findByRole("button", { name: /Forest Ops Lead/ }, { timeout: 2500 })
})
