import { and, eq, sql } from "drizzle-orm"
import type { z } from "zod"
import { modules, policy } from "@/config/scoring"
import { isPublicReview } from "@/config/public-sites"
import { Fault } from "@/locales/errors"
import { db } from "@/lib/database/client"
import { scans, steps, reports, findings, results } from "@/lib/database/schema"
import { stale, summary, owned, readScan } from "@/lib/database/queries"
import { permission } from "@/lib/verification/service"
import type { scanInput } from "@/lib/validation/input"
import { issue, type Summary } from "@/lib/scoring/model"
import { labHost } from "./lab"
import { run } from "./run"
export const labEnabled = () =>
  process.env.LAB_MODE === "loopback" && (!process.env.VERCEL || process.env.WORKER_MODE === "external")
export async function create(session: string, data: z.infer<typeof scanInput>) {
  const profile = "profile" in data ? data.profile : null
  const domain = "domain" in data ? data.domain : labHost
  if (profile && !labEnabled()) throw new Fault("disabled", 409)
  const options =
    "domain" in data
      ? { selector: data.selector, mail: data.mail, purpose: data.purpose }
      : { mail: "auto" as const, purpose: "public" as const }
  if (!profile && !isPublicReview(domain, options) && !(await permission(session, domain)))
    throw new Fault("proof", 403)
  await stale()
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(8794121)`)
    const active = await tx
      .select({ session: scans.session, domain: scans.domain })
      .from(scans)
      .where(eq(scans.state, "running"))
    if (active.length >= 6 || active.some((s) => s.session === session || (!profile && s.domain === domain)))
      throw new Fault("busy", 429)
    const [row] = await tx
      .insert(scans)
      .values({ session, domain, profile, options, state: "running", version: policy.version })
      .returning()
    await tx.insert(steps).values(modules.map((name) => ({ name, scanId: row.id, state: "pending" })))
    return summary(row)
  })
}
const running = (id: string) => and(eq(scans.id, id), eq(scans.state, "running"))
export async function execute(s: Summary) {
  const { id } = s
  const controller = new AbortController()
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(60000)])
  let polling = false
  const timer = setInterval(async () => {
    if (polling) return
    polling = true
    try {
      if (!(await db.select({ id: scans.id }).from(scans).where(running(id))).length) controller.abort()
    } catch {
      controller.abort()
    } finally {
      polling = false
    }
  }, 600)
  try {
    if (!s.profile) {
      const row = await db.select({ owner: scans.session }).from(scans).where(running(id))
      if (!row[0] || (!isPublicReview(s.domain, s.options) && !(await permission(row[0].owner, s.domain))))
        throw new Error("expired")
    }
    const out = await run(s, signal, async (event) => {
      const [ok] = await db
        .update(steps)
        .set(event)
        .where(
          and(
            eq(steps.scanId, id),
            eq(steps.name, event.name),
            sql`exists(select 1 from scans where id=${id} and state='running')`,
          ),
        )
        .returning()
      if (!ok) throw Error("cancelled")
    })
    await db.transaction(async (tx) => {
      const [ok] = await tx
        .update(scans)
        .set({ rating: out.rating, duration: out.duration, state: "completed", finished: new Date() })
        .where(running(id))
        .returning()
      if (!ok) return
      await tx.insert(results).values(out.checks.map((result) => ({ scanId: id, rule: result.id, result })))
      const issues = out.checks.filter(issue)
      if (issues.length)
        await tx.insert(findings).values(issues.map((c) => ({ scanId: id, rule: c.id, risk: c.risk })))
      await tx.insert(reports).values({
        scanId: id,
        session: ok.session,
        details: { cert: out.cert, records: out.records, technologies: out.technologies },
      })
    })
  } catch (e) {
    const [failure] = await db
      .update(scans)
      .set({
        state: "failed",
        error: signal.aborted ? "timeout" : "service",
        finished: new Date(),
        duration: Date.now() - Date.parse(s.created),
      })
      .where(running(id))
      .returning()
    if (failure)
      console.error(
        JSON.stringify({ event: "scan_failed", id, type: e instanceof Error ? e.name : "unknown" }),
      )
  } finally {
    clearInterval(timer)
  }
}
export async function change(session: string, id: string, remove: boolean) {
  const s = await readScan(session, id)
  if (remove) {
    if (s.state === "running") throw new Fault("state", 409)
    await db.delete(scans).where(owned(session, id))
  } else {
    const [ok] = await db
      .update(scans)
      .set({ state: "cancelled", finished: new Date(), duration: Date.now() - s.created.getTime() })
      .where(and(owned(session, id), running(id)))
      .returning()
    if (!ok) throw new Fault("state", 409)
    await db
      .update(steps)
      .set({ state: "cancelled" })
      .where(and(eq(steps.scanId, id), eq(steps.state, "running")))
  }
  return { ok: true }
}
