import type { Options } from "@/lib/validation/input"

export const publicSites = [
  { name: "WEBGUARD", domain: "webguard.daxynpao.com" },
  { name: "LOW", domain: "wbtestlow.daxynpao.com" },
  { name: "HIGH", domain: "wbtesthigh.daxynpao.com" },
] as const
export type PublicSite = (typeof publicSites)[number]

// Only the standard homepage review is pre-authorized. This never grants domain ownership.
export function isPublicReview(domain: string, options: Options) {
  return (
    publicSites.some((site) => site.domain === domain) &&
    options.purpose === "public" &&
    options.mail === "auto" &&
    options.selector === undefined
  )
}

export function matchPublicSite(input: string) {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "")
  return publicSites.find((site) => site.domain === host)
}
