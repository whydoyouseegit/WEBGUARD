import { cookies } from "next/headers"
import { randomBytes } from "node:crypto"
import { eq, and, gt, sql, count } from "drizzle-orm"
import { db } from "../database/client"
import { sessions, audit } from "../database/schema"
import { hash } from "./secret"
import { Fault } from "@/locales/errors"

export const days = Math.max(1, Math.min(365, Number.parseInt(process.env.RETENTION_DAYS || "30", 10) || 30))
export function actor(req: Request) {
  // Vercel overwrites this header. Bare Node deployments default to one shared limiter.
  const addr = process.env.VERCEL === "1" ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0] : "local"
  return hash("ip:" + (addr || "global"))
}
export async function limit(key: string, event: string, max: number, session?: string) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${event + key}))`)
    const [row] = await tx
      .select({ n: count() })
      .from(audit)
      .where(
        and(eq(audit.actor, key), eq(audit.event, event), gt(audit.created, new Date(Date.now() - 60000))),
      )
    if (row.n >= max) throw new Fault("busy", 429)
    await tx.insert(audit).values({ actor: key, event, session })
  })
}
export async function session(key: string) {
  const jar = await cookies(),
    secure = !!process.env.APP_ORIGIN?.startsWith("https://")
  const name = secure ? "__Host-wg" : "wg_session"
  const token = jar.get(name)?.value
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const [row] = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.hash, hash(token)), gt(sessions.expires, new Date())))
    if (row) return row.id
  }
  await limit(key, "session", 30)
  const value = randomBytes(32).toString("hex")
  const maxAge = days * 86400
  const [row] = await db
    .insert(sessions)
    .values({ hash: hash(value), expires: new Date(Date.now() + maxAge * 1000) })
    .returning()
  jar.set(name, value, { httpOnly: true, secure, sameSite: "strict", maxAge, path: "/" })
  return row.id
}
