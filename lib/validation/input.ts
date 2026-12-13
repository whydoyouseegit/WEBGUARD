import { z } from "zod"
import { isIP } from "node:net"
import { getDomain, parse } from "tldts"

export function normalize(raw: string) {
  const text = raw.trim()
  if (!/^(?:https?:\/\/)?[^\s\\/?#@%:]+(?::(?:80|443))?\/?$/iu.test(text)) return null
  try {
    const u = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text)
    const h = u.hostname.toLowerCase()
    if (
      u.port ||
      isIP(h) ||
      !parse(h).isIcann ||
      h.length > 240 ||
      !h.split(".").every((p) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(p)) ||
      !getDomain(h, { allowPrivateDomains: true, detectIp: true, validateHostname: true }) ||
      /\.(?:local|localhost|test|internal|onion|invalid|arpa|lan|home|example|corp|localdomain)$/.test(h) ||
      !/[a-z]/.test(h.split(".").at(-1)!)
    )
      return null
    return h
  } catch {
    return null
  }
}
export const domain = z
  .string()
  .max(260)
  .transform((v, ctx) => {
    const h = normalize(v)
    if (!h) {
      ctx.addIssue({ code: "custom", message: "domain" })
      return z.NEVER
    }
    return h
  })
export const uid = z.uuid()
export const verifyInput = z.strictObject({
  domain,
  method: z.enum(["dns", "file"]).default("dns"),
  challenge: uid.optional(),
})
export const profile = z.enum(["minimal", "partial", "extended"])
export type Profile = z.infer<typeof profile>
export const scanInput = z.union([
  z.strictObject({ profile }),
  z.strictObject({
    domain,
    selector: z
      .string()
      .regex(/^[a-z0-9_-]{1,48}$/i)
      .optional(),
    mail: z.enum(["auto", "yes", "no"]).default("auto"),
    purpose: z.enum(["public", "private", "api"]).default("public"),
  }),
])
export type Options = {
  selector?: string
  mail: "auto" | "yes" | "no"
  purpose: "public" | "private" | "api"
}
export const compareInput = z.strictObject({ before: uid, after: uid }).refine((v) => v.before !== v.after)
