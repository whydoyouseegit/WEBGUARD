import { bytesPerEntry, includesDigest, maximumEntries, validTime } from "./index-format"
export type Reputation =
  { state: "match" | "absent"; modified: string; matched?: string } | { state: "unknown" | "na" }
export async function lookup(host: string, base: string | null, signal: AbortSignal): Promise<Reputation> {
  if (!base) return { state: "na" }
  try {
    const response = await fetch("/api/visitor/warnings", {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
    })
    const modified = response.headers.get("x-webguard-snapshot")
    if (!response.ok || !modified || !validTime(Date.parse(modified))) return { state: "unknown" }
    const index = new Uint8Array(await response.arrayBuffer())
    if (!index.length || index.length % bytesPerEntry || index.length > maximumEntries * bytesPerEntry)
      return { state: "unknown" }
    let name = host
    while (name === base || name.endsWith("." + base)) {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(name))
      if (includesDigest(index, new Uint8Array(digest))) return { state: "match", matched: name, modified }
      if (name === base) break
      name = name.slice(name.indexOf(".") + 1)
    }
    return { state: "absent", modified }
  } catch {
    return { state: "unknown" }
  }
}
