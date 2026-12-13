export const policy = {
  version: "1.0.0",
  weights: { ssl: 30, headers: 25, cookies: 15, dns: 10, content: 10, general: 10 },
  pass: { passed: 1, partial: 0.5, failed: 0 },
  bands: [
    [95, "A+"],
    [85, "A"],
    [70, "B"],
    [50, "C"],
    [30, "D"],
    [0, "F"],
  ] as const,
  criticalCap: 29,
  minCoverage: 70,
  minChecks: 5,
  highCoverage: 90,
  expiryWarningDays: 30,
  hstsMin: 15552000,
  rules: {
    https: ["ssl", 5, "high"],
    valid: ["ssl", 5, "critical"],
    trust: ["ssl", 4, "critical"],
    hostname: ["ssl", 4, "critical"],
    expiry: ["ssl", 3, "medium"],
    versions: ["ssl", 3, "medium"],
    upgrade: ["ssl", 3, "medium"],
    redirect: ["ssl", 3, "medium"],
    csp: ["headers", 5, "medium"],
    hsts: ["headers", 4, "medium"],
    frame: ["headers", 3, "medium"],
    mime: ["headers", 2, "medium"],
    referrer: ["headers", 2, "low"],
    permissions: ["headers", 1, "low"],
    coop: ["headers", 1, "low"],
    corp: ["headers", 1, "low"],
    coep: ["headers", 1, "low"],
    cors: ["headers", 2, "medium"],
    cache: ["headers", 3, "high"],
    secure: ["cookies", 4, "high"],
    httpOnly: ["cookies", 3, "high"],
    sameSite: ["cookies", 3, "medium"],
    domain: ["cookies", 1, "low"],
    path: ["cookies", 1, "low"],
    lifetime: ["cookies", 1, "low"],
    prefix: ["cookies", 2, "medium"],
    caa: ["dns", 1, "low"],
    dnssec: ["dns", 2, "medium"],
    mx: ["dns", 1, "low"],
    spf: ["dns", 2, "medium"],
    dmarc: ["dns", 3, "medium"],
    dkim: ["dns", 1, "low"],
    mixed: ["content", 4, "high"],
    forms: ["content", 4, "high"],
    scripts: ["content", 0, "informational"],
    integrity: ["content", 2, "low"],
    password: ["content", 0, "informational"],
    server: ["general", 3, "low"],
    powered: ["general", 3, "low"],
    metadata: ["general", 4, "low"],
    tech: ["general", 0, "informational"],
  },
} as const
export type Id = keyof typeof policy.rules
export type Category = keyof typeof policy.weights
export const modules = ["ssl", "headers", "cookies", "dns", "email", "content", "technologies"] as const
export type Module = (typeof modules)[number]
export function moduleOf(id: Id): Module {
  if (["mx", "spf", "dmarc", "dkim"].includes(id)) return "email"
  if (id === "server" || id === "powered") return "headers"
  if (id === "metadata") return "content"
  const c = policy.rules[id][0]
  return c === "general" ? "technologies" : c
}
export const ids = Object.keys(policy.rules) as Id[]
