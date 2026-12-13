import { test, expect } from "vitest"
import { headers } from "@/lib/scanner/headers"
import { cookies } from "@/lib/scanner/cookies"
import { content } from "@/lib/scanner/content"
import { dns } from "@/lib/scanner/dns"
import { email, spfSyntax } from "@/lib/scanner/email"
import { ssl } from "@/lib/scanner/ssl"
import { technologies } from "@/lib/scanner/technologies"
import { score } from "@/lib/scoring"
import { compare } from "@/lib/reports/compare"
import { csv } from "@/lib/reports/export"
import type { Data } from "@/lib/scanner/input"
import type { Report, Check } from "@/lib/scoring/model"
import { run } from "@/workers/run"
import { labHost } from "@/workers/lab"
import { ids } from "@/config/scoring"
import data from "@/config/demo.json"

const sample = data as Report
function site(): Data {
  return {
    host: "example.org",
    dns: {},
    options: { mail: "auto", purpose: "public" },
    page: {
      url: "https://example.org",
      chain: [200],
      code: 200,
      body: "<p>Site</p>",
      headers: { "content-type": "text/html" },
    },
  }
}
const status = (rows: Check[], id: string) => rows.find((c) => c.id === id)?.status
test("CSP alternative to X-Frame-Options and HSTS context", () => {
  const d = site()
  d.page!.headers["content-security-policy"] = "frame-ancestors 'self'; script-src 'nonce-NEVER_EXPORT'"
  d.page!.headers["strict-transport-security"] = "max-age=300"
  expect(status(headers(d), "frame")).toBe("passed")
  expect(status(headers(d), "hsts")).toBe("partial")
  expect(JSON.stringify(headers(d))).not.toContain("NEVER_EXPORT")
  expect(status(headers(d), "cache")).toBe("na")
  d.options.purpose = "private"
  expect(status(headers(d), "cache")).toBe("failed")
})
test("cookie purpose, prefix and secret removal", () => {
  const d = site()
  expect(cookies(d).every((c) => c.status === "na")).toBe(true)
  d.page!.headers["set-cookie"] = ["__Host-theme=SECRET; Secure; SameSite=Lax; Path=/a"]
  expect(status(cookies(d), "httpOnly")).toBe("na")
  expect(status(cookies(d), "prefix")).toBe("failed")
  expect(JSON.stringify(cookies(d))).not.toContain("SECRET")
})
test("mixed resources and unsafe forms do not disclose field values", () => {
  const d = site()
  d.page!.body =
    '<img src="http://example.org"><form action="http://example.org"><input type=password value=PRIVATE></form>'
  for (const key of ["mixed", "forms"]) expect(status(content(d), key)).toBe("failed")
  expect(JSON.stringify(content(d))).not.toContain("PRIVATE")
  d.page!.headers.server = "nginx"
  expect(technologies(d).list[0].confidence).toBe("medium")
})
test("DNSKEY is insufficient, MX and selector applicability", () => {
  const d = site()
  d.dns = { DNSKEY: { ad: true, values: ["key"] }, MX: { ad: false, values: ["0 ."] } }
  expect(status(dns(d), "dnssec")).toBe("unknown")
  expect(email(d).every((c) => c.status === "na")).toBe(true)
  d.dns.A = { ad: true, values: ["1.1.1.1"] }
  expect(status(dns(d), "dnssec")).toBe("passed")
  expect(spfSyntax("v=spf1 ip4:999.2.3.4 -all")).toBe(false)
  expect(spfSyntax("v=spf1 include:example.org ~all")).toBe(true)
})
test("TLS identity errors cap the score", () => {
  const d = site()
  delete d.page
  d.error = "ERR_TLS_CERT_ALTNAME_INVALID"
  const updated = sample.checks.map((c) =>
    c.id === "hostname" ? ssl(d).find((v) => v.id === "hostname")! : c,
  )
  expect(score(updated).score).toBe(29)
  expect(score(updated).grade).toBe("F")
})
test("weights, exclusions, unknowns, coverage and grade thresholds", () => {
  const all = sample.checks.map((c) => ({ ...c, risk: "informational" as const, status: "passed" as const }))
  expect(score(all).grade).toBe("A+")
  expect(score(all.map((c) => (c.category === "cookies" ? { ...c, status: "na" } : c))).score).toBe(100)
  expect(score(all.map((c) => (c.category === "headers" ? { ...c, status: "partial" } : c))).score).toBe(88)
  expect(score(all.map((c) => (c.category === "ssl" ? { ...c, status: "failed" } : c))).score).toBe(70)
  const absent = score(all.map((c) => ({ ...c, status: "unknown" })))
  expect(absent).toMatchObject({ grade: null, coverage: 0, score: null, reliable: false })
  expect(score(all.slice(0, 3)).grade).toBeNull()
})
test("controlled HTTPS integration, comparison, CSV and redaction", async () => {
  const reports: Report[] = []
  for (const profile of ["minimal", "partial", "extended"] as const) {
    const r = await run(
      {
        domain: labHost,
        id: crypto.randomUUID(),
        profile,
        created: new Date().toISOString(),
        options: { mail: "auto", purpose: "public" },
      },
      AbortSignal.timeout(6000),
    )
    expect(r.checks).toHaveLength(ids.length)
    expect(csv(r, "ru")).not.toContain("DO_NOT_STORE_COOKIE")
    expect(r.cert?.protocol).toMatch(/^TLS/)
    reports.push(r)
  }
  const [a, b, c] = reports
  expect(a.rating.score!).toBeLessThan(b.rating.score!)
  expect(b.rating.score!).toBeLessThan(c.rating.score!)
  expect(compare(a, c).rows.some((row) => row.type === "fixed")).toBe(true)
  expect(compare(a, { ...c, rating: { ...c.rating, version: "2" } }).delta).toBeNull()
  expect(() => compare(a, { ...c, domain: "example.org" })).toThrow()
})
test("abort stops work", async () => {
  await expect(run({ ...sample, profile: null }, AbortSignal.abort())).rejects.toThrow()
})
