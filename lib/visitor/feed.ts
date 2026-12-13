import { createHash } from "node:crypto"
import { domainToASCII } from "node:url"
import { bytesPerEntry, maximumEntries, validTime } from "./index-format"
const feed = "https://hole.cert.pl/domains/v2/domains.txt"
const maximumBytes = 8 * 1024 * 1024
const refresh = 15 * 60 * 1000
type Snapshot = { data: Uint8Array<ArrayBuffer>; modified: number }
let saved: Snapshot | undefined
let inFlight: Promise<Snapshot> | undefined
let retryAt = 0

export function buildIndex(text: string) {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length > maximumEntries) throw Error("oversize")
  const entries: Buffer[] = []
  for (const line of lines) {
    const name = line.trim().toLowerCase().replace(/\.$/, "")
    if (!name || name.length > 253 || !name.includes(".") || !/^[-a-z0-9._]+$/.test(name)) continue
    const host = domainToASCII(name)
    if (!host) continue
    entries.push(createHash("sha256").update(host).digest().subarray(0, bytesPerEntry))
  }
  if (!entries.length || entries.length < lines.length * 0.98) throw Error("format")
  entries.sort(Buffer.compare)
  return new Uint8Array(Buffer.concat(entries))
}
async function download(): Promise<Snapshot> {
  const response = await fetch(feed, {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(7500),
    headers: { Accept: "text/plain" },
  })
  const modified = Date.parse(response.headers.get("last-modified") || "")
  if (
    response.status !== 200 ||
    !response.body ||
    !validTime(modified) ||
    !response.headers.get("content-type")?.startsWith("text/plain") ||
    Number(response.headers.get("content-length")) > maximumBytes
  ) {
    await response.body?.cancel()
    throw Error("unavailable")
  }
  const reader = response.body.getReader(),
    chunks: Uint8Array[] = []
  let length = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    length += value.byteLength
    if (length > maximumBytes) {
      await reader.cancel()
      throw Error("oversize")
    }
    chunks.push(value)
  }
  const data = buildIndex(Buffer.concat(chunks).toString("utf8"))
  if (data.length < 1000 * bytesPerEntry) throw Error("truncated")
  return { data, modified }
}
export async function snapshot() {
  if (Date.now() >= retryAt && !inFlight) {
    inFlight = download()
      .then((value) => {
        saved = value
        retryAt = Date.now() + refresh
        return value
      })
      .catch((error) => {
        retryAt = Date.now() + 60000
        throw error
      })
      .finally(() => {
        inFlight = undefined
      })
  }
  if (inFlight) await inFlight.catch(() => undefined)
  return saved && validTime(saved.modified) ? saved : undefined
}
