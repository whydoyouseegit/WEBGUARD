import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { load } from "cheerio"
import { describe, expect, it } from "vitest"
import { ids } from "@/config/scoring"
import { superLowReport } from "@/lib/scanner/super-low"
import { score } from "@/lib/scoring"
import { scanInput } from "@/lib/validation/input"

const { auditMarkup, renderLow } = createRequire(import.meta.url)("../test-sites/low-audit.mjs")
const site = (file: string) => readFileSync("test-sites/" + file, "utf8").replaceAll("\r\n", "\n")

describe("SUPER LOW simulation", () => {
  it("uses every registered rule exactly once and derives an F from the ordinary score", () => {
    const report = superLowReport()
    expect(report.checks.map((row) => row.id).sort()).toEqual([...ids].sort())
    expect(report.rating).toEqual(score(report.checks))
    expect(report.rating).toMatchObject({ reliable: true, score: 14, raw: 14, grade: "F", findings: 34 })
    expect(report.checks.filter((c) => c.risk === "critical").map((c) => c.id)).toEqual([
      "valid",
      "trust",
      "hostname",
    ])
    expect(report.checks.filter((c) => c.risk === "high")).toHaveLength(5)
    expect(report.checks.some((c) => c.status === "passed")).toBe(false)
  })

  it("keeps unavailable evidence unknown and sample payloads out of the report", () => {
    const report = superLowReport()
    expect(scanInput.safeParse({ domain: report.domain }).success).toBe(false)
    expect(report.checks.filter((c) => c.status === "unknown").map((c) => c.id)).toEqual([
      "https",
      "expiry",
      "redirect",
      "dnssec",
    ])
    expect(JSON.stringify(report)).not.toMatch(/<script|__Host-session=|cdn\.invalid|archive\.invalid/)
  })

  it("keeps the published LOW page in sync and the examples inert", () => {
    const html = site("wbtestlow/public/index.html")
    const report = superLowReport()
    expect(html).toBe(renderLow(site("low.html"), report))
    expect(site("wbtestlow/public/style.css")).toBe(site("low.css"))
    const $ = load(html)
    expect($(".failure strong").text()).toBe(report.rating.score + "/100 · " + report.rating.grade)
    expect($(".failure small").text()).toContain(String(report.rating.findings))
    expect($("a.report").attr("href")).toBe("https://webguard.daxynpao.com/report/super-low")
    expect($("script, input, textarea, select, iframe, button:not([disabled])")).toHaveLength(0)
    expect($(".journal li")).toHaveLength(auditMarkup(html).length)
    expect($(".journal li").length).toBeGreaterThanOrEqual(10)
  })

  it("does not report markup problems on a clean page", () => {
    expect(auditMarkup(site("wbtesthigh/public/index.html"))).toEqual([])
  })
})
