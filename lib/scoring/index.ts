import { policy, type Category } from "@/config/scoring"
import { issue, type Check, type Rating } from "./model"
export const categories = Object.keys(policy.weights) as Category[]
export function coefficient(c: Check) {
  return c.status === "passed" || c.status === "partial" || c.status === "failed"
    ? policy.pass[c.status]
    : null
}
export function influence(c: Check, checks: Check[]) {
  const total = checks
    .filter((q) => q.category === c.category && coefficient(q) !== null)
    .reduce((s, q) => s + q.weight, 0)
  return total ? (policy.weights[c.category] * c.weight * (1 - (coefficient(c) ?? 1))) / total : 0
}
export function score(checks: Check[]): Rating {
  const relevant = checks.filter((c) => c.weight > 0 && c.status !== "na" && c.status !== "warning")
  const known = relevant.filter((c) => coefficient(c) !== null)
  const coverage = relevant.length ? Math.floor((100 * known.length) / relevant.length) : 0
  let sum = 0,
    weights = 0
  const values = {} as Rating["categories"]
  for (const key of categories) {
    const rows = known.filter((c) => c.category === key)
    const weight = rows.reduce((s, c) => s + c.weight, 0)
    if (!weight) {
      values[key] = null
      continue
    }
    const ratio = rows.reduce((s, c) => s + c.weight * coefficient(c)!, 0) / weight
    values[key] = Math.round(100 * ratio)
    sum += policy.weights[key] * ratio
    weights += policy.weights[key]
  }
  const cap = known.some((c) => c.risk === "critical" && c.status === "failed")
  const raw = weights ? Math.round((100 * sum) / weights) : null
  const result = raw === null ? null : Math.min(raw, cap ? policy.criticalCap : 100)
  const reliable =
    coverage >= policy.minCoverage &&
    known.length >= policy.minChecks &&
    known.some((c) => c.category === "ssl") &&
    known.some((c) => c.category === "headers")
  return {
    score: result,
    raw,
    grade: reliable && result !== null ? policy.bands.find(([min]) => result >= min)![1] : null,
    coverage,
    reliable,
    capped: cap,
    categories: values,
    known: known.length,
    total: relevant.length,
    findings: checks.filter(issue).length,
    version: policy.version,
  }
}
