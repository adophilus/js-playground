import type { JobType } from "./api/db"

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export function formatSalary(salary: number): string {
  return usd.format(salary)
}

const typeLabels: Record<JobType, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
}

export function jobTypeLabel(type: JobType): string {
  return typeLabels[type]
}

export function postedAgo(timestamp: number): string {
  // backend timestamps are seconds since the epoch
  const seconds = Math.max(60, Math.floor(Date.now() / 1000 - timestamp))
  const days = Math.floor(seconds / 86_400)
  if (days >= 30) return `posted ${Math.floor(days / 30)}mo ago`
  if (days >= 7) return `posted ${Math.floor(days / 7)}w ago`
  if (days >= 1) return `posted ${days}d ago`
  return `posted ${Math.max(1, Math.floor(seconds / 3600))}h ago`
}
