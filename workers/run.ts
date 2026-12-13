import { modules, type Module, ids } from "@/config/scoring"
import { score } from "@/lib/scoring"
import { issue, type Check, type Report } from "@/lib/scoring/model"
import { ssl } from "@/lib/scanner/ssl"
import { headers } from "@/lib/scanner/headers"
import { cookies } from "@/lib/scanner/cookies"
import { content } from "@/lib/scanner/content"
import { collect, dns, publicRecords } from "@/lib/scanner/dns"
import { email } from "@/lib/scanner/email"
import { technologies } from "@/lib/scanner/technologies"
import type { Data } from "@/lib/scanner/input"
import type { Profile, Options } from "@/lib/validation/input"
import * as net from "@/lib/security/network"
import { laboratory, labHost } from "./lab"
type Step = { name: Module; state: "running" | "completed"; count: number; issues: number; ms: number }
export async function run(
  meta: { id: string; domain: string; options: Options; profile: Profile | null; created: string },
  signal: AbortSignal,
  onStep: (step: Step) => Promise<void> = async () => {},
): Promise<Report> {
  const started = performance.now()
  const { domain: host, options, profile } = meta
  if (profile && host !== labHost) throw Error("profile")
  const d: Data = { host, options, dns: {} }
  const checks: Check[] = []
  let tech: Report["technologies"] = []
  const lab = profile ? await laboratory(profile, signal) : null
  async function measure(name: Module): Promise<Check[]> {
    switch (name) {
      case "ssl": {
        try {
          d.page = await (lab ? lab.page() : net.page(host, signal))
        } catch (e) {
          if (lab) throw e
          d.error = ((e as NodeJS.ErrnoException).code || "").match(/^[A-Z_0-9]{2,64}$/)?.[0] || "UNAVAILABLE"
        }
        const version = (v: "TLSv1.2" | "TLSv1.3") =>
          (lab ? lab.version(v) : net.version(host, v, signal)).catch(() => null)
        d.versions = d.page ? await Promise.all([version("TLSv1.2"), version("TLSv1.3")]) : [null, null]
        d.upgrade = await (lab ? lab.upgrade() : net.httpUpgrade(host, signal)).catch(() => null)
        return ssl(d)
      }
      case "headers":
        return headers(d)
      case "cookies":
        return cookies(d)
      case "dns":
        d.dns = await collect(d, signal, lab?.query)
        return dns(d)
      case "email":
        return email(d)
      case "content":
        return content(d)
      case "technologies": {
        const t = technologies(d)
        tech = t.list
        return t.checks
      }
    }
  }
  try {
    for (const name of modules) {
      signal.throwIfAborted()
      await onStep({ name, state: "running", count: 0, issues: 0, ms: 0 })
      const time = performance.now()
      const rows = await measure(name)
      signal.throwIfAborted()
      checks.push(...rows)
      await onStep({
        name,
        state: "completed",
        count: rows.length,
        issues: rows.filter(issue).length,
        ms: Math.round(performance.now() - time),
      })
    }
    if (checks.length !== ids.length || new Set(checks.map((c) => c.id)).size !== ids.length)
      throw Error("registry")
    return {
      ...meta,
      state: "completed",
      duration: Math.round(performance.now() - started),
      checks,
      cert: d.page?.cert,
      records: publicRecords(d.dns),
      technologies: tech,
      rating: score(checks),
    }
  } finally {
    lab?.close()
  }
}
