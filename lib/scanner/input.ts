import type { IncomingHttpHeaders } from "node:http"
import type { Options } from "../validation/input"
export type Certificate = { issuer: string; from: string; to: string; protocol: string; cipher: string }
export type Page = {
  code: number
  url: string
  chain: number[]
  headers: IncomingHttpHeaders
  body: string | null
  cert?: Certificate
  blocked?: boolean
}
export const recordTypes = [
  "A",
  "AAAA",
  "CNAME",
  "MX",
  "NS",
  "TXT",
  "CAA",
  "DS",
  "DNSKEY",
  "DMARC",
  "DKIM",
] as const
export type RR = (typeof recordTypes)[number]
export type Records = Partial<Record<RR, { values: string[]; ad: boolean }>>
export type Data = {
  host: string
  page?: Page
  error?: string
  upgrade?: boolean | null
  versions?: (boolean | null)[]
  dns: Records
  options: Options
}
export function header(d: Data, name: string) {
  const v = d.page?.headers[name.toLowerCase()]
  return Array.isArray(v) ? v.join(", ") : (v ?? "")
}
export function html(d: Data) {
  return !!d.page?.body && /^(?:text\/html|application\/xhtml\+xml)\b/i.test(header(d, "content-type"))
}
