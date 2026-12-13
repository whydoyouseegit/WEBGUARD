import { eq, and, asc } from "drizzle-orm"
import { db } from "@/lib/database/client"
import { scans, steps } from "@/lib/database/schema"
import { permission } from "@/lib/verification/service"
import { summary } from "@/lib/database/queries"
import { policy } from "@/config/scoring"
import { execute, labEnabled } from "./jobs"
export async function nextJob() {
  const job = await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ scan: scans })
      .from(scans)
      .innerJoin(steps, eq(steps.scanId, scans.id))
      .where(and(eq(scans.state, "running"), eq(steps.name, "ssl"), eq(steps.state, "pending")))
      .orderBy(asc(scans.created))
      .limit(1)
      .for("update", { skipLocked: true })
    if (!row) return
    await tx
      .update(steps)
      .set({ state: "running" })
      .where(and(eq(steps.scanId, row.scan.id), eq(steps.name, "ssl")))
    return row.scan
  })
  if (!job) return false
  if (
    job.version !== policy.version ||
    (job.profile ? !labEnabled() : !(await permission(job.session, job.domain)))
  ) {
    await db
      .update(scans)
      .set({ state: "failed", error: job.profile ? "disabled" : "proof", finished: new Date() })
      .where(and(eq(scans.id, job.id), eq(scans.state, "running")))
  } else await execute(summary(job))
  return true
}
