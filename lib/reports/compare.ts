import { issue, type Report, type Check } from "@/lib/scoring/model"
import { Fault } from "@/locales/errors"
export function comparable(a: Report, b: Report) {
  return (
    a.rating.version === b.rating.version &&
    a.options.mail === b.options.mail &&
    a.options.purpose === b.options.purpose &&
    a.options.selector === b.options.selector
  )
}
export function compare(before: Report, after: Report) {
  if (before.domain !== after.domain || before.id === after.id) throw new Fault("domain", 400)
  const compatible = comparable(before, after)
  const numeric = compatible && before.rating.reliable && after.rating.reliable
  const delta = numeric ? after.rating.score! - before.rating.score! : null
  const classification = (a?: Check, b?: Check) => {
    if (!a || !b) return "changed"
    if (a.status === b.status && a.value.en === b.value.en && a.evidence.en === b.evidence.en) return "same"
    if (issue(a) && b.status === "passed") return "fixed"
    if (!issue(a) && a.status !== "unknown" && issue(b)) return "new"
    return "changed"
  }
  const rows = [...new Set([...before.checks, ...after.checks].map((c) => c.id))].map((id) => {
    const a = before.checks.find((c) => c.id === id),
      b = after.checks.find((c) => c.id === id)
    return { id, type: classification(a, b) }
  })
  return { before, after, compatible, delta, rows }
}
export type Comparison = ReturnType<typeof compare>
