import { type Id, policy, moduleOf } from "@/config/scoring"
import { sources } from "@/config/sources"
import { bi, type Text } from "@/locales/lang"
import { labels } from "@/locales/labels"
import type { Check, Status } from "../scoring/model"

export const none = bi("Не обнаружено", "Not observed"),
  yes = bi("Да", "Yes"),
  no = bi("Нет", "No"),
  invalid = bi("Вне профиля", "Outside profile")
export function test(v: boolean | null | undefined, bad: Status = "failed"): Status {
  return v == null ? "unknown" : v ? "passed" : bad
}
export const count = (n: number, all: number) => bi(`Затронуто ${n} из ${all}`, `${n} of ${all} affected`)
export type Outcome = [Status, (Text | string)?, (Text | string)?]
type Pair = string | Text
export function check(
  id: Id,
  source: keyof typeof sources,
  title: Pair,
  description: Pair,
  expected: Pair,
  impact: Text,
  advice: Text,
  run: () => Outcome,
): Check {
  const start = performance.now()
  const [status, value, evidence] = run()
  const [category, weight, risk] = policy.rules[id]
  const text = (x: Pair) => (typeof x === "string" ? bi(x, x) : x)
  return {
    id,
    module: moduleOf(id),
    category,
    weight,
    risk: status === "failed" || status === "partial" ? risk : status === "warning" ? "low" : "informational",
    title: text(title),
    description: text(description),
    expected: text(expected),
    impact,
    advice,
    source: sources[source],
    status,
    value: text(value ?? labels[status]),
    evidence: text(evidence ?? value ?? labels[status]),
    ms: Math.round((performance.now() - start) * 1000) / 1000,
  }
}
