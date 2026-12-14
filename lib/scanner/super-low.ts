import { score } from "@/lib/scoring"
import type { Report } from "@/lib/scoring/model"
import { content } from "./content"
import { cookies } from "./cookies"
import { dns, publicRecords } from "./dns"
import { email } from "./email"
import { headers } from "./headers"
import type { Data } from "./input"
import { ssl } from "./ssl"
import { technologies } from "./technologies"

const host = "super-low.webguard.test"
const record = (...values: string[]) => ({ values, ad: false })

// These samples are only parsed in memory. Never serve the response or fetch its URLs.
const sample: Data = {
  host,
  options: { purpose: "private", mail: "yes", selector: "archive" },
  dns: {
    A: record("192.0.2.42"),
    AAAA: record(),
    CNAME: record(),
    NS: record("ns.webguard.test."),
    CAA: record('0 iodef "mailto:report@webguard.test"'),
    DS: record(),
    DNSKEY: record(),
    MX: record(),
    TXT: record("v=spf1 a -all", "v=spf1 mx -all"),
    DMARC: record("v=DMARC1; p=unknown"),
    DKIM: record(),
  },
  page: {
    url: "https://" + host + "/",
    code: 200,
    chain: [200],
    headers: {
      "content-type": "text/html",
      "cache-control": "public",
      "set-cookie": ["__Host-session=demo; Domain=example.invalid; Path=archive; Max-Age=forever"],
      "referrer-policy": "legacy",
      "permissions-policy": "camera=legacy",
      "cross-origin-opener-policy": "off",
      "cross-origin-resource-policy": "off",
      "cross-origin-embedder-policy": "off",
      "access-control-allow-origin": "https://one.invalid, https://two.invalid",
      server: "Archive/1.0",
      "x-powered-by": "WebguardRetro/0.8",
    },
    body: `<!doctype html><title>Archive</title>
      <meta name="generator" content="WebguardRetro 0.8"><meta name="debug" content="demo">
      <img src="http://assets.invalid/cover.png"><img src="http://assets.invalid/banner.png">
      <form action="http://archive.invalid/vote"></form><form action="http://archive.invalid/search"></form>
      <script src="https://cdn.invalid/archive-1.0.js"></script>`,
  },
}

// A single failed handshake only exposes one error. Use independent examples
// for the three certificate checks, separate from the sample HTTP response.
function certificateExamples() {
  const connection: Data = { host, options: sample.options, dns: {}, upgrade: false, versions: [true, false] }
  const examples = new Map([
    ["valid", "CERT_HAS_EXPIRED"],
    ["trust", "CERT_UNTRUSTED"],
    ["hostname", "ERR_TLS_CERT_ALTNAME_INVALID"],
  ])
  return ssl(connection).map((check) => {
    const error = examples.get(check.id)
    if (!error) return check
    return ssl({ ...connection, error }).find((row) => row.id === check.id)!
  })
}

export function superLowReport(): Report {
  const started = performance.now()
  const tech = technologies(sample)
  const checks = [
    ...certificateExamples(),
    ...headers(sample),
    ...cookies(sample),
    ...dns(sample),
    ...email(sample),
    ...content(sample),
    ...tech.checks,
  ]
  return {
    id: "super-low",
    domain: host,
    profile: null,
    state: "completed",
    options: sample.options,
    created: new Date().toISOString(),
    duration: Math.round(performance.now() - started),
    checks,
    rating: score(checks),
    records: publicRecords(sample.dns),
    technologies: tech.list,
  }
}
