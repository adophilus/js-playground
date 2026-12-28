import { randomUUID } from "node:crypto";
import type { Kysely } from "kysely";
import type { Database } from "./database";

const DAY_SECONDS = 86_400;

const companies = [
  { key: "co-northwind", name: "Northwind Labs" },
  { key: "co-tidewater", name: "Tidewater Software" },
  { key: "co-verdant", name: "Verdant Analytics" },
  { key: "co-copperleaf", name: "Copperleaf Studio" },
  { key: "co-halcyon", name: "Halcyon Fintech" },
  { key: "co-driftwood", name: "Driftwood Games" },
  { key: "co-lumen", name: "Lumen Health" },
  { key: "co-parcelbee", name: "Parcelbee" },
  { key: "co-mossandmain", name: "Moss & Main" },
  { key: "co-solstice", name: "Solstice Energy" },
  { key: "co-quill", name: "Quill Legal Tech" },
];

const jobs: Array<{
  key: string;
  companyKey: string;
  title: string;
  location: string;
  description: string;
  type: "full_time" | "part_time" | "internship";
  remote: 0 | 1;
  salary: number;
  daysAgo: number;
}> = [
  {
    key: "job-01",
    companyKey: "co-northwind",
    title: "Senior Frontend Engineer",
    location: "Portland, Oregon",
    description:
      "Own the design system behind our mapping products. You will pair with product designers every day, keep a large React codebase fast on low-power devices, and mentor two mid-level engineers. We ship to production weekly behind feature flags.",
    type: "full_time",
    remote: 0,
    salary: 145_000,
    daysAgo: 12,
  },
  {
    key: "job-02",
    companyKey: "co-tidewater",
    title: "Rust Platform Engineer",
    location: "Austin, Texas",
    description:
      "Build the ingest pipeline that moves two billion events a day. You will live in Rust and tracing dashboards, cut p99 latency another 30%, and review designs from the storage team. Async Rust experience strongly preferred.",
    type: "full_time",
    remote: 1,
    salary: 178_000,
    daysAgo: 5,
  },
  {
    key: "job-03",
    companyKey: "co-verdant",
    title: "Data Platform Intern",
    location: "Seattle, Washington",
    description:
      "A twelve-week summer placement on the data platform team. You will ship one real dbt model end to end, sit in on incident reviews, and leave with a portfolio project and a returning-offer conversation.",
    type: "internship",
    remote: 0,
    salary: 62_000,
    daysAgo: 3,
  },
  {
    key: "job-04",
    companyKey: "co-copperleaf",
    title: "Product Designer",
    location: "Brooklyn, New York",
    description:
      "Three days a week in our Greenpoint studio, shaping brand sites and editorial products for cultural clients. Strong typography instincts matter more than your Figma velocity. Portfolio required.",
    type: "part_time",
    remote: 0,
    salary: 78_000,
    daysAgo: 20,
  },
  {
    key: "job-05",
    companyKey: "co-halcyon",
    title: "Staff Backend Engineer, Payments",
    location: "New York, New York",
    description:
      "Lead the ledger rewrite that keeps a million merchants reconciled. Expect hard consistency problems, a weekly design-review culture, and an on-call rotation you will help make boring. Prior payments experience required.",
    type: "full_time",
    remote: 1,
    salary: 210_000,
    daysAgo: 32,
  },
  {
    key: "job-06",
    companyKey: "co-driftwood",
    title: "Developer Advocate",
    location: "Remote — Americas",
    description:
      "Be the technical voice of our modding platform: write samples, stream builds, and turn forum threads into roadmap items. We want someone who has shipped a game or a tool people actually use.",
    type: "full_time",
    remote: 1,
    salary: 132_000,
    daysAgo: 7,
  },
  {
    key: "job-07",
    companyKey: "co-lumen",
    title: "Clinical Data Analyst",
    location: "Boston, Massachusetts",
    description:
      "Twenty-four hours a week turning trial data into tables clinicians can act on. SQL and a calm mind about PHI are non-negotiable; we will teach you the regulatory side.",
    type: "part_time",
    remote: 0,
    salary: 81_000,
    daysAgo: 2,
  },
  {
    key: "job-08",
    companyKey: "co-parcelbee",
    title: "Engineering Manager, Growth",
    location: "London, United Kingdom",
    description:
      "Run two squads of five owns experimentation and checkout. You will still review code most weeks, guard the deploy velocity your teams are proud of, and grow your next two managers from within.",
    type: "full_time",
    remote: 0,
    salary: 165_000,
    daysAgo: 16,
  },
  {
    key: "job-09",
    companyKey: "co-mossandmain",
    title: "Frontend Intern, Accessibility",
    location: "Toronto, Canada",
    description:
      "An eight-month co-op term auditing and rebuilding our public-facing components to WCAG 2.2 AA. You will learn screen-reader testing from an accessibility specialist and ship the fixes yourself.",
    type: "internship",
    remote: 0,
    salary: 48_000,
    daysAgo: 9,
  },
  {
    key: "job-10",
    companyKey: "co-solstice",
    title: "Solar Operations Coordinator",
    location: "Denver, Colorado",
    description:
      "Keep forty community solar gardens producing. You will schedule maintenance crews, chase interconnection paperwork, and translate inverter telemetry into plain-English summaries for co-op members.",
    type: "full_time",
    remote: 0,
    salary: 68_000,
    daysAgo: 25,
  },
  {
    key: "job-11",
    companyKey: "co-quill",
    title: "Contracts Engineer",
    location: "Remote — European Union",
    description:
      "Twenty hours a week building clause-extraction tooling over a corpus of ten million contracts. Python and a working knowledge of document structure beat buzzwords; EU work authorization required.",
    type: "part_time",
    remote: 1,
    salary: 95_000,
    daysAgo: 41,
  },
  {
    key: "job-12",
    companyKey: "co-tidewater",
    title: "Senior Rust Engineer, Search",
    location: "Remote — Global",
    description:
      "Take our ranking service from fast to instant. You will tune Tantivy indexes, own the feature-store cache, and set the bar for testing in a team that deploys forty times a day.",
    type: "full_time",
    remote: 1,
    salary: 192_000,
    daysAgo: 1,
  },
];

const users: Array<{
  email: string;
  name: string;
  password: string;
  role: "admin" | "user";
}> = [
  {
    email: "admin@grove.dev",
    name: "Ada Root",
    password: "admin1234",
    role: "admin",
  },
  {
    email: "casey@example.dev",
    name: "Casey Pine",
    password: "casey1234",
    role: "user",
  },
];

export type SeedSummary = { companies: number; jobs: number; users: number };

export async function seed(db: Kysely<Database>): Promise<SeedSummary | null> {
  const alreadySeeded = await db
    .selectFrom("companies")
    .selectAll()
    .executeTakeFirst();

  if (alreadySeeded) return null;

  const nowSeconds = Math.floor(Date.now() / 1000);

  const companyIds = new Map<string, string>();

  for (const company of companies) {
    const id = randomUUID();
    companyIds.set(company.key, id);
    await db
      .insertInto("companies")
      .values({ id, name: company.name, created_at: nowSeconds })
      .execute();
  }

  for (const job of jobs) {
    await db
      .insertInto("jobs")
      .values({
        id: randomUUID(),
        title: job.title,
        company_id: companyIds.get(job.companyKey)!,
        location: job.location,
        description: job.description,
        type: job.type,
        remote: job.remote,
        salary: job.salary,
        created_at: nowSeconds - job.daysAgo * DAY_SECONDS,
      })
      .execute();
  }

  for (const user of users) {
    await db
      .insertInto("users")
      .values({
        id: randomUUID(),
        name: user.name,
        email: user.email,
        password: user.password,
        role: user.role,
        created_at: nowSeconds,
      })
      .execute();
  }

  return { companies: companies.length, jobs: jobs.length, users: users.length };
}
