import { Resolver } from "node:dns/promises"
import { hash } from "../security/secret"
import { readProof } from "../security/network"
export const validFor = 86400000
export const challengeFor = 15 * 60000
export function proof(id: string, session: string, host: string, method: string) {
  return {
    token: "webguard-verification=" + hash([id, session, host, method].join("|")),
    location: method === "file" ? "https://" + host + "/.well-known/webguard.txt" : "_webguard." + host,
  }
}
export async function confirm(host: string, method: string, token: string) {
  try {
    if (method === "file") return (await readProof(host, AbortSignal.timeout(8000))) === token
    const r = new Resolver({ timeout: 2500, tries: 1 })
    const txt = await r.resolveTxt("_webguard." + host + ".")
    return txt.some((parts) => parts.join("") === token)
  } catch {
    return false
  }
}
