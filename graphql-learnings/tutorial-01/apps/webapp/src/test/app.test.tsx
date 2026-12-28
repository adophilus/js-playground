import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { signIn } from "../api/client"
import App from "../App"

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
    {
      id: "job-03",
      title: "Clinical Data Analyst",
      company: { id: "c-lumen", name: "Lumen Health" },
      location: "Boston, Massachusetts",
      description: "Analyze care-outcome datasets.",
      type: "part_time",
      remote: false,
      salary: 81_000,
      created_at: Math.floor((now - 2 * day) / 1000),
      is_applied: false,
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
    me: async () => null,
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
    signOut: async () => true,
    createJob: vi.fn(),
  }
})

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

const findCard = (title: string) =>
  screen.findByRole("button", { name: new RegExp(title, "i") })

const getCard = (title: string) =>
  screen.getByRole("button", { name: new RegExp(title, "i") })

test("typing in search filters the visible cards", async () => {
  const user = userEvent.setup()
  renderApp()
  expect(await findCard("Senior Frontend Engineer")).toBeTruthy()
  expect(getCard("Clinical Data Analyst")).toBeTruthy()

  await user.type(screen.getByLabelText("Search jobs"), "portland")

  expect(await findCard("Senior Frontend Engineer")).toBeTruthy()
  await waitFor(() => {
    expect(screen.queryByRole("button", { name: /Clinical Data Analyst/ })).toBeNull()
  })
})

test("a search with no matches shows the empty state", async () => {
  const user = userEvent.setup()
  renderApp()
  await findCard("Senior Frontend Engineer")

  await user.type(screen.getByLabelText("Search jobs"), "zanzibar")

  expect(await screen.findByText("No roles match")).toBeTruthy()
  await waitFor(() => {
    expect(screen.queryByRole("button", { name: /Senior Frontend Engineer/ })).toBeNull()
  })
})

test("applying from the dialog updates the card and the toggle", async () => {
  const user = userEvent.setup()
  renderApp()
  await user.click(await findCard("Senior Frontend Engineer"))

  const dialog = screen.getByRole("dialog")
  const toggle = within(dialog).getByRole("button", { name: "Apply" })
  expect(toggle.getAttribute("aria-pressed")).toBe("false")

  await user.click(toggle)

  await waitFor(
    () => expect(toggle.getAttribute("aria-pressed")).toBe("true"),
    { timeout: 2500 },
  )
  await user.click(within(dialog).getByRole("button", { name: "Close" }))
  const card = await findCard("Senior Frontend Engineer")
  expect(within(card).queryByText("Applied")).not.toBeNull()
})

test("unpressing Apply cancels the application", async () => {
  const user = userEvent.setup()
  renderApp()
  await user.click(await findCard("Data Platform Intern"))

  const dialog = screen.getByRole("dialog")
  const toggle = within(dialog).getByRole("button", { name: "Apply" })
  expect(toggle.getAttribute("aria-pressed")).toBe("true")

  await user.click(toggle)

  await waitFor(
    () => expect(toggle.getAttribute("aria-pressed")).toBe("false"),
    { timeout: 2500 },
  )
  await user.click(within(dialog).getByRole("button", { name: "Close" }))
  const card = getCard("Data Platform Intern")
  expect(within(card).queryByText("Applied")).toBeNull()
})

test("signing in via the form calls signIn with the form values", async () => {
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole("button", { name: "Sign in" }))
  await user.type(screen.getByLabelText("Email"), "wren@example.com")
  await user.type(screen.getByLabelText("Password"), "mossy-hollow")
  await user.click(screen.getByRole("button", { name: "Continue" }))

  await waitFor(() =>
    expect(signIn).toHaveBeenCalledWith({
      email: "wren@example.com",
      password: "mossy-hollow",
    }),
  )
  expect(await screen.findByText("Wren Takahashi")).toBeTruthy()
  expect(screen.queryByRole("dialog")).toBeNull()
})
