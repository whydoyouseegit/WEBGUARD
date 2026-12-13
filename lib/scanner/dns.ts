import https from "node:https"
import { readBounded, publicIP } from "../security/network"
import { z } from "zod"
import { recordTypes, type RR, type Data, type Records } from "./input"
import { check, test } from "./check"
import { bi as b } from "@/locales/lang"
const types = {
  A: 1,
  AAAA: 28,
  CNAME: 5,
  MX: 15,
  NS: 2,
  TXT: 16,
  CAA: 257,
  DS: 43,
  DNSKEY: 48,
  DMARC: 16,
  DKIM: 16,
}
const response = z.object({
  Status: z.number(),
  AD: z.boolean(),
  TC: z.boolean(),
  Answer: z.array(z.object({ name: z.string(), type: z.number(), data: z.string() })).optional(),
})
export function parseRecords(value: unknown, rr: RR, name: string) {
  const r = response.parse(value)
  if (r.TC || ![0, 3].includes(r.Status)) return
  const values = (r.Answer || [])
    .filter((a) => a.type === types[rr] && a.name.toLowerCase().replace(/\.$/, "") === name)
    .map((a) => a.data.replace(/"\s*"/g, "").replace(/^"|"$/g, ""))
  if ((rr === "A" || rr === "AAAA") && values.some((ip) => !publicIP(ip))) return
  return { values, ad: r.AD }
}
function query(name: string, rr: RR, signal: AbortSignal) {
  return new Promise<unknown>((ok, fail) => {
    const params = new URLSearchParams({ name, type: String(types[rr]), cd: "0", do: "1" })
    const req = https.get(
      "https://dns.google/resolve?" + params,
      { signal: AbortSignal.any([signal, AbortSignal.timeout(3200)]), agent: false },
      async (res) => {
        try {
          if (res.statusCode !== 200) {
            res.destroy()
            throw Error("dns")
          }
          ok(JSON.parse(await readBounded(res, 65536)))
        } catch (e) {
          fail(e)
        }
      },
    )
    req.on("error", fail)
  })
}
export async function collect(d: Data, signal: AbortSignal, fetchRecord = query) {
  const names = recordTypes.filter((type) => type !== "DKIM" || d.options.selector)
  const records: Records = {}
  async function next() {
    while (names.length) {
      signal.throwIfAborted()
      const type = names.shift()!
      const name =
        (type === "DMARC" ? "_dmarc." : type === "DKIM" ? d.options.selector + "._domainkey." : "") + d.host
      if (name.length > 253) continue
      try {
        records[type] = parseRecords(await fetchRecord(name, type, signal), type, name.toLowerCase())
      } catch {
        records[type] = undefined
      }
    }
  }
  await Promise.all([next(), next(), next()])
  return records
}
export function publicRecords(records: Records) {
  const safe: Record<string, string[]> = {}
  for (const key of recordTypes) {
    const r = records[key]
    if (!r) continue
    safe[key] = ["A", "AAAA", "CNAME", "MX", "NS"].includes(key)
      ? r.values.filter((v) => /^[a-z0-9. :_-]{1,254}$/i.test(v)).slice(0, 12)
      : ["× " + r.values.length + (r.ad ? " · AD" : "")]
  }
  return safe
}
export function dns(d: Data) {
  return [
    check(
      "caa",
      "caa",
      "CAA",
      b("Ограничение выдачи сертификатов", "Issuer restrictions"),
      "issue / issuewild",
      b(
        "Отсутствие записи на узле не исключает наследование.",
        "Absent host records do not rule out inheritance.",
      ),
      b("Проверьте политику CAA в зоне и у родителей.", "Review CAA on this name and its parents."),
      () => {
        const v = d.dns.CAA?.values
        return !v
          ? ["unknown"]
          : !v.length
            ? ["na", "0"]
            : [
                test(
                  v.some((x) => /\bissue(?:wild)?\b/i.test(x)),
                  "partial",
                ),
                String(v.length),
              ]
      },
    ),
    check(
      "dnssec",
      "dns",
      "DNSSEC",
      b("Флаг AD валидирующего резолвера для A или AAAA", "Validating resolver AD flag on A or AAAA"),
      "AD = true",
      b(
        "Без валидации нельзя подтвердить подлинность DNS-ответа.",
        "Authenticity cannot be confirmed without validation.",
      ),
      b("Сверьте DS и ключи зоны с регистратором.", "Check the DS and zone keys with the registrar."),
      () => {
        const signed = [d.dns.A, d.dns.AAAA].filter((r) => r?.values.length)
        return signed.length && signed.every((r) => r?.ad)
          ? ["passed", "AD = true"]
          : [
              "unknown",
              signed.length ? "AD ≠ true" : undefined,
              "DS × " +
                (d.dns.DS?.values.length ?? "?") +
                " / DNSKEY × " +
                (d.dns.DNSKEY?.values.length ?? "?"),
            ]
      },
    ),
  ]
}
