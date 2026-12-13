import { and, eq, gt, isNotNull, isNull } from "drizzle-orm"
import type { z } from "zod"
import { db } from "../database/client"
import { verifications as v, domains } from "../database/schema"
import { challengeFor, validFor, confirm, proof } from "./proof"
import type { verifyInput } from "../validation/input"
import { Fault } from "@/locales/errors"
export async function permission(session: string, domain: string) {
  const [row] = await db
    .select({ expires: v.expires })
    .from(v)
    .innerJoin(domains, eq(v.domainId, domains.id))
    .where(
      and(
        eq(domains.session, session),
        eq(domains.domain, domain),
        gt(v.expires, new Date()),
        isNotNull(v.verified),
      ),
    )
    .limit(1)
  return row?.expires
}
export async function verify(session: string, { domain, method, challenge }: z.infer<typeof verifyInput>) {
  const existing = await permission(session, domain)
  if (existing) return { verified: true, domain, expires: existing }
  const [item] = await db
    .insert(domains)
    .values({ session, domain })
    .onConflictDoUpdate({ target: [domains.session, domains.domain], set: { domain } })
    .returning()
  if (!challenge) {
    const expires = new Date(Date.now() + challengeFor)
    const [created] = await db.insert(v).values({ domainId: item.id, method, expires }).returning()
    return {
      verified: false,
      domain,
      method,
      challenge: created.id,
      expires,
      ...proof(created.id, session, domain, method),
    }
  }
  const pending = () =>
    and(
      eq(v.id, challenge),
      eq(v.method, method),
      eq(v.domainId, item.id),
      isNull(v.verified),
      gt(v.expires, new Date()),
    )
  const [row] = await db.select().from(v).where(pending())
  if (!row) throw new Fault("expired", 410)
  if (!(await confirm(domain, method, proof(challenge, session, domain, method).token)))
    throw new Fault("waiting", 422)
  const expires = new Date(Date.now() + validFor)
  const [saved] = await db.update(v).set({ verified: new Date(), expires }).where(pending()).returning()
  if (!saved) throw new Fault("expired", 410)
  return { verified: true, domain, expires }
}
