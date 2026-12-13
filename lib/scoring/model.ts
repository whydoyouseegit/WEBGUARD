import type { Text } from "@/locales/lang"
import type { Category, Module, Id } from "@/config/scoring"
import type { Certificate } from "../scanner/input"
import type { Options, Profile } from "../validation/input"
export const risks = ["critical", "high", "medium", "low", "informational"] as const
export const statuses = ["passed", "partial", "failed", "warning", "na", "unknown"] as const
export type Risk = (typeof risks)[number]
export type Status = (typeof statuses)[number]
export type Check = {
  id: Id
  module: Module
  category: Category
  title: Text
  description: Text
  expected: Text
  impact: Text
  advice: Text
  source: string
  status: Status
  risk: Risk
  weight: number
  value: Text
  evidence: Text
  ms: number
}
export type Rating = {
  score: number | null
  raw: number | null
  grade: string | null
  coverage: number
  reliable: boolean
  capped: boolean
  categories: Record<Category, number | null>
  known: number
  total: number
  findings: number
  version: string
}
export type Summary = {
  id: string
  domain: string
  profile: Profile | null
  created: string
  duration: number
  state: "running" | "completed" | "failed" | "cancelled"
  rating: Rating | null
  options: Options
}
export type Report = Summary & {
  checks: Check[]
  rating: Rating
  cert?: Certificate
  records: Record<string, string[]>
  technologies: { label: Text; confidence: "high" | "medium" | "low"; via: string }[]
}
export type Progress = Summary & {
  modules: { name: Module; state: string; count: number; issues: number; ms: number }[]
  error?: string | null
}
export const issue = (r: Check) => ["partial", "failed", "warning"].includes(r.status)
