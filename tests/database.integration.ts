import { config } from "dotenv"
import { Resolver } from "node:dns/promises"
import { vi, test, expect, afterEach } from "vitest"
import { eq } from "drizzle-orm"
import { sessions, verifications } from "@/lib/database/schema"
import * as net from "@/lib/security/network"
config({ path: [".env.local", ".env"], quiet: true })
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})
test("local PostgreSQL, proof lifecycle, cancellation, external queue and cascade", async () => {
  const url = new URL(process.env.DATABASE_URL!)
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw Error("Local test database required")
  vi.stubEnv("LAB_MODE", "loopback")
  vi.stubEnv("WORKER_MODE", "external")
  const { db, pool } = await import("@/lib/database/client")
  const { verify, permission } = await import("@/lib/verification/service")
  const { create, change } = await import("@/workers/jobs")
  const { report, progress } = await import("@/lib/database/queries")
  const { nextJob } = await import("@/workers/queue")
  const [own, other] = await db
    .insert(sessions)
    .values([1, 2].map(() => ({ hash: crypto.randomUUID(), expires: new Date(Date.now() + 300000) })))
    .returning()
  try {
    for (const method of ["dns", "file"] as const) {
      const domain = method + ".example.org"
      const proof = await verify(own.id, { domain, method })
      if (!("token" in proof) || !proof.token) throw Error("missing challenge")
      const args = { domain, method, challenge: proof.challenge }
      await expect(verify(other.id, args)).rejects.toMatchObject({ code: "expired" })
      if (method === "dns") vi.spyOn(Resolver.prototype, "resolveTxt").mockResolvedValue([[proof.token]])
      else vi.spyOn(net, "readProof").mockResolvedValue(proof.token)
      expect((await verify(own.id, args)).verified).toBe(true)
      expect((await verify(own.id, { method, domain })).verified).toBe(true)
      expect(await permission(other.id, domain)).toBeFalsy()
      await db
        .update(verifications)
        .set({ expires: new Date(0) })
        .where(eq(verifications.id, proof.challenge!))
      expect(await permission(own.id, domain)).toBeFalsy()
    }
    const a = await create(own.id, { profile: "minimal" })
    await change(own.id, a.id, false)
    expect((await progress(own.id, a.id)).state).toBe("cancelled")
    const b = await create(own.id, { profile: "extended" })
    expect(await nextJob()).toBe(true)
    expect((await report(own.id, b.id)).rating.score).toBe(100)
    await expect(report(other.id, b.id)).rejects.toMatchObject({ code: "missing" })
    await change(own.id, b.id, true)
    await expect(report(own.id, b.id)).rejects.toMatchObject({ code: "missing" })
  } finally {
    for (const s of [own, other]) await db.delete(sessions).where(eq(sessions.id, s.id))
    await pool.end()
  }
})
