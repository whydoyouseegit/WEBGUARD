import { Resolver } from "node:dns/promises"
import { isIP } from "node:net"
import http from "node:http"
import https from "node:https"
import tls from "node:tls"
import ipaddr from "ipaddr.js"
import { normalize } from "../validation/input"
import type { Page, Certificate } from "../scanner/input"

export function publicIP(address: string) {
  if (!isIP(address) || address.includes("%")) return false
  const ip = ipaddr.parse(address)
  if (ip.range() !== "unicast" || address === "168.63.129.16") return false
  if (ip instanceof ipaddr.IPv6) {
    const [first, second] = ip.parts
    return (
      first >= 0x2000 &&
      first <= 0x3fff &&
      !(first === 0x2001 && (second < 0x200 || second === 0xdb8)) &&
      first !== 0x2002 &&
      (first & 0xfff0) !== 0x3ff0
    )
  }
  return true
}
export function checkedAddress(answers: string[]) {
  if (!answers.length || answers.some((ip) => !publicIP(ip))) throw Error("blocked")
  return answers[0]
}
export async function resolvePublic(host: string) {
  if (normalize(host) !== host) throw Error("blocked")
  const r = new Resolver({ timeout: 1800, tries: 1 })
  const none = (err: NodeJS.ErrnoException) => {
    if (err.code === "ENODATA") return []
    throw err
  }
  const [v4, v6] = await Promise.all([r.resolve4(host + ".").catch(none), r.resolve6(host + ".").catch(none)])
  return checkedAddress([...v4, ...v6])
}
export function destination(url: URL, host: string) {
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.port ||
    url.hostname !== host ||
    url.username ||
    url.password ||
    url.href.length > 2048
  )
    throw Error("blocked")
  return url
}
export const maxBytes = 1024 * 1024
export function readBounded(res: http.IncomingMessage, limit: number): Promise<string> {
  return new Promise((ok, fail) => {
    const chunks: Buffer[] = []
    let size = 0
    res
      .on("error", fail)
      .on("data", (buf: Buffer) => {
        size += buf.length
        if (size > limit) {
          res.destroy()
          fail(Error("size"))
        } else chunks.push(buf)
      })
      .on("end", () => ok(Buffer.concat(chunks).toString("utf8")))
  })
}
export function peer(socket: tls.TLSSocket): Certificate {
  const c = socket.getPeerCertificate()
  if (!socket.authorized || !c?.valid_to) throw Error("tls")
  return {
    issuer: String(c.issuer.O || c.issuer.CN || "")
      .replace(/[^\p{L}\p{N} ()+.,-]/gu, "")
      .slice(0, 90),
    from: new Date(c.valid_from).toISOString(),
    to: new Date(c.valid_to).toISOString(),
    protocol: socket.getProtocol() || "",
    cipher: socket.getCipher().name,
  }
}
async function request(host: string, url: URL, signal: AbortSignal, proof = false): Promise<Page> {
  destination(url, host)
  const address = await resolvePublic(host)
  const secure = url.protocol === "https:"
  return new Promise((ok, fail) => {
    // The socket always receives an IP literal. Host, SNI and identity checks use the verified DNS name.
    const req = (secure ? https : http).request(
      {
        hostname: address,
        port: secure ? 443 : 80,
        servername: host,
        checkServerIdentity: (_, c) => tls.checkServerIdentity(host, c),
        rejectUnauthorized: true,
        method: "GET",
        path: url.pathname + url.search,
        agent: false,
        maxHeaderSize: 32768,
        signal: AbortSignal.any([signal, AbortSignal.timeout(5500)]),
        headers: {
          Host: host,
          "User-Agent": "Webguard/1.0 (owner configuration review)",
          "Accept-Encoding": "identity",
          Accept: proof ? "text/plain" : "text/html,*/*;q=0.1",
        },
      },
      async (res) => {
        try {
          if (
            !res.socket.remoteAddress ||
            ipaddr.process(res.socket.remoteAddress).toString() !== ipaddr.process(address).toString()
          )
            throw Error("blocked")
          const cert = secure ? peer(res.socket as tls.TLSSocket) : undefined
          const code = res.statusCode ?? 0
          const skip =
            !secure ||
            code >= 300 ||
            (!!res.headers["content-encoding"] && res.headers["content-encoding"] !== "identity")
          const body = skip ? null : await readBounded(res, proof ? 512 : maxBytes)
          if (skip) res.destroy()
          ok({ code, headers: res.headers, cert, body, url: url.href, chain: [code] })
        } catch (e) {
          res.destroy()
          fail(e)
        }
      },
    )
    req.on("error", fail).end()
  })
}
export const redirectCodes = [301, 302, 303, 307, 308]
export async function page(host: string, signal: AbortSignal) {
  let url = new URL("https://" + host + "/")
  const seen = new Set<string>()
  const chain: number[] = []
  for (;;) {
    const res = await request(host, url, signal)
    chain.push(res.code)
    seen.add(url.href)
    if (!redirectCodes.includes(res.code)) return { ...res, chain }
    let next: URL
    try {
      if (!res.headers.location) throw Error("redirect")
      next = destination(new URL(res.headers.location, url), host)
      if (next.protocol !== "https:" || seen.has(next.href) || chain.length > 4) throw Error("redirect")
    } catch {
      return { ...res, chain, blocked: true }
    }
    url = next
  }
}
export async function httpUpgrade(host: string, signal: AbortSignal) {
  const res = await request(host, new URL("http://" + host + "/"), signal)
  if (!redirectCodes.includes(res.code) || !res.headers.location) return res.code >= 400 ? null : false
  try {
    return destination(new URL(res.headers.location, "http://" + host), host).protocol === "https:"
  } catch {
    return null
  }
}
export async function version(
  host: string,
  v: "TLSv1.2" | "TLSv1.3",
  signal: AbortSignal,
): Promise<boolean | null> {
  const address = await resolvePublic(host)
  return new Promise((resolve) => {
    const options = {
      host: address,
      servername: host,
      port: 443,
      rejectUnauthorized: true,
      minVersion: v,
      maxVersion: v,
      signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
    }
    const s = tls.connect(options)
    s.once("secureConnect", () => {
      resolve(s.authorized && s.getProtocol() === v)
      s.destroy()
    })
    s.once("error", (e: NodeJS.ErrnoException) => {
      resolve(e.code?.includes("PROTOCOL_VERSION") ? false : null)
      s.destroy()
    })
  })
}
export async function readProof(host: string, signal: AbortSignal) {
  const res = await request(host, new URL("https://" + host + "/.well-known/webguard.txt"), signal, true)
  return res.code === 200 ? res.body?.trim() : null
}
