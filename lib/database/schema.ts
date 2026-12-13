import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  jsonb,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core"
import type { Check, Summary, Rating, Report } from "../scoring/model"
import type { Module } from "@/config/scoring"
import type { Profile, Options } from "../validation/input"
const time = (name: string) => timestamp(name, { withTimezone: true })
const key = () => uuid("id").defaultRandom().primaryKey()
const created = () => time("created_at").defaultNow().notNull()
export const sessions = pgTable(
  "sessions",
  { id: key(), hash: text().unique().notNull(), created: created(), expires: time("expires_at").notNull() },
  (t) => [index("session_exp").on(t.expires)],
)
const owner = () =>
  uuid("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" })
export const domains = pgTable("domains", { id: key(), session: owner(), domain: text().notNull() }, (t) => [
  uniqueIndex("owned_domain").on(t.session, t.domain),
])
export const verifications = pgTable(
  "domain_verifications",
  {
    id: key(),
    domainId: uuid("domain_id")
      .references(() => domains.id, { onDelete: "cascade" })
      .notNull(),
    method: text().notNull(),
    created: created(),
    verified: time("verified_at"),
    expires: time("expires_at").notNull(),
  },
  (t) => [index("domain_exp").on(t.domainId, t.expires)],
)
export const versions = pgTable("scoring_versions", {
  version: text().primaryKey(),
  policy: jsonb().notNull(),
  parameters: integer().notNull(),
  created: created(),
})
export const scans = pgTable(
  "scans",
  {
    id: key(),
    session: owner(),
    domain: text().notNull(),
    profile: text().$type<Profile>(),
    options: jsonb().$type<Options>().notNull(),
    state: text().$type<Summary["state"]>().notNull(),
    created: created(),
    finished: time("finished_at"),
    duration: integer().notNull().default(0),
    rating: jsonb().$type<Rating>(),
    version: text()
      .references(() => versions.version)
      .notNull(),
    error: text(),
  },
  (t) => [
    index("session_history").on(t.session, t.created),
    index("past_domain").on(t.session, t.domain, t.created),
    index("scan_status").on(t.state, t.created),
  ],
)
const scanId = () =>
  uuid("scan_id")
    .references(() => scans.id, { onDelete: "cascade" })
    .notNull()
export const steps = pgTable(
  "scan_modules",
  {
    scanId: scanId(),
    name: text().$type<Module>().notNull(),
    state: text().notNull(),
    ms: integer().default(0).notNull(),
    count: integer().default(0).notNull(),
    issues: integer().default(0).notNull(),
  },
  (t) => [primaryKey({ columns: [t.scanId, t.name] })],
)
export const results = pgTable(
  "scan_results",
  { scanId: scanId(), rule: text().notNull(), result: jsonb().$type<Check>().notNull() },
  (t) => [primaryKey({ columns: [t.scanId, t.rule] })],
)
export const findings = pgTable(
  "findings",
  { scanId: scanId(), rule: text().notNull(), risk: text().notNull() },
  (t) => [primaryKey({ columns: [t.scanId, t.rule] })],
)
export const reports = pgTable(
  "reports",
  {
    scanId: scanId().primaryKey(),
    session: owner(),
    details: jsonb().$type<Pick<Report, "cert" | "technologies" | "records">>().notNull(),
    created: created(),
  },
  (t) => [index("report_owner").on(t.session, t.created)],
)
export const audit = pgTable(
  "audit_logs",
  {
    id: key(),
    session: uuid("session_id").references(() => sessions.id, { onDelete: "set null" }),
    actor: text().notNull(),
    event: text().notNull(),
    created: created(),
  },
  (t) => [index("rate").on(t.actor, t.event, t.created), index("audit_time").on(t.created)],
)
