import { and, eq, desc, gt, lt, isNull, sql, count, avg } from "drizzle-orm"
import { db } from "./client"
import { scans, steps, reports, results, versions, audit, sessions, verifications } from "./schema"
import { days } from "../security/session"
import { modules, policy, ids } from "@/config/scoring"
import { Fault } from "@/locales/errors"
import type { Summary, Report } from "../scoring/model"
const cutoff = () => new Date(Date.now() - days * 86400000)
export const owned = (session: string, id?: string) =>
  and(eq(scans.session, session), id ? eq(scans.id, id) : undefined, gt(scans.created, cutoff()))
export async function purge() {
  await db.delete(sessions).where(lt(sessions.expires, new Date()))
  await db.delete(scans).where(lt(scans.created, cutoff()))
  await db.delete(verifications).where(lt(verifications.expires, new Date()))

  await db.delete(audit).where(lt(audit.created, cutoff()))
}
export async function stale() {
  await db
    .update(scans)
    .set({ state: "failed", error: "timeout", finished: new Date() })
    .where(and(eq(scans.state, "running"), lt(scans.created, new Date(Date.now() - 95000))))
}
export function summary(s: typeof scans.$inferSelect): Summary {
  return {
    domain: s.domain,
    id: s.id,
    state: s.state,
    options: s.options,
    profile: s.profile,
    created: s.created.toISOString(),
    rating: s.rating,
    duration: s.duration,
  }
}
export async function history(session: string) {
  await stale()
  return (await db.select().from(scans).where(owned(session)).orderBy(desc(scans.created))).map(summary)
}
export async function readScan(session: string, id: string) {
  const [s] = await db.select().from(scans).where(owned(session, id))
  if (!s) throw new Fault("missing", 404)
  return s
}
export async function progress(session: string, id: string) {
  await stale()
  const s = await readScan(session, id)
  const rows = await db
    .select({ name: steps.name, state: steps.state, ms: steps.ms, count: steps.count, issues: steps.issues })
    .from(steps)
    .where(eq(steps.scanId, id))
  return {
    ...summary(s),
    error: s.error,
    modules: rows.sort((a, b) => modules.indexOf(a.name) - modules.indexOf(b.name)),
  }
}
export async function report(session: string, id: string): Promise<Report> {
  const s = await readScan(session, id)
  if (!s.rating || s.state !== "completed") throw new Fault("state", 409)
  const [row] = await db
    .select()
    .from(reports)
    .where(and(eq(reports.scanId, id), eq(reports.session, session)))
  if (!row) throw new Fault("missing", 404)
  const checks = (await db.select().from(results).where(eq(results.scanId, id)))
    .map((r) => r.result)
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  return { ...summary(s), rating: s.rating, ...row.details, checks }
}
export async function stats() {
  const [v] = await db.select().from(versions).where(eq(versions.version, policy.version))
  const [row] = await db
    .select({
      completed: count(),
      average: avg(scans.duration),
      findings: sql<number>`coalesce(sum((${scans.rating}->>'findings')::int),0)`.mapWith(Number),
    })
    .from(scans)
    .where(and(eq(scans.state, "completed"), isNull(scans.profile), gt(scans.created, cutoff())))
  return { ...row, average: row.average ? Number(row.average) : null, parameters: v.parameters }
}
