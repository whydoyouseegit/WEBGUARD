import { describe, expect, it } from "vitest"
import { isPublicReview, matchPublicSite, publicSites } from "@/config/public-sites"
import { scanInput } from "@/lib/validation/input"

describe("public homepage reviews", () => {
  const standard = { purpose: "public", mail: "auto" } as const
  it.each(publicSites)("accepts only the standard review for $domain", (site) => {
    const url = "https://" + site.domain.toUpperCase() + "/"
    expect(matchPublicSite(url)).toBe(site)
    const input = scanInput.parse({ domain: url })
    expect(input).toEqual({ domain: site.domain, ...standard })
    expect(isPublicReview(site.domain, standard)).toBe(true)
    expect(isPublicReview(site.domain, { ...standard, selector: "test" })).toBe(false)
    expect(isPublicReview(site.domain, { ...standard, purpose: "api" })).toBe(false)
    expect(isPublicReview(site.domain, { ...standard, mail: "yes" })).toBe(false)
  })
  it.each([
    "daxynpao.com",
    "other.daxynpao.com",
    "www.webguard.daxynpao.com",
    "wbtesthigh.daxynpao.com.example.org",
    "webguard.daxynpao.com@other.example.org",
    "wbtestlow.daxynpao.com/private",
  ])("does not grant access to %s", (domain) => {
    expect(matchPublicSite(domain)).toBeUndefined()
    expect(isPublicReview(domain, standard)).toBe(false)
  })
})
