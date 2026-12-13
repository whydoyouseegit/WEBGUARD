import http from "node:http"
import https from "node:https"
import { once } from "node:events"
import type { AddressInfo } from "node:net"
import type { TLSSocket } from "node:tls"
import { generate } from "selfsigned"
import type { Profile } from "@/lib/validation/input"
import { peer, readBounded } from "@/lib/security/network"
import type { Page, RR } from "@/lib/scanner/input"
export const labHost = "lab.webguard.test"
const pin = "127.0.0.1"
const typeId = {
  A: 1,
  AAAA: 28,
  CNAME: 5,
  MX: 15,
  NS: 2,
  TXT: 16,
  CAA: 257,
  DS: 43,
  DNSKEY: 48,
  DMARC: 16,
  DKIM: 16,
}
export function fixture(profile: Profile) {
  const basic = profile === "minimal",
    full = profile === "extended"
  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Set-Cookie":
      "session=DO_NOT_STORE_COOKIE; Path=/" +
      (basic ? "" : "; Secure; SameSite=Lax") +
      (full ? "; HttpOnly" : ""),
  }
  if (!full) headers["Server"] = "nginx/1.26"
  if (!basic)
    Object.assign(headers, {
      "Strict-Transport-Security": full ? "max-age=31536000" : "max-age=300",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": full ? "default-src 'self'; frame-ancestors 'none'" : "default-src *",
    })
  if (full)
    Object.assign(headers, {
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=()",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    })
  const html =
    "<!doctype html><title>Lab</title>" +
    (basic ? '<meta name="generator" content="Lab 1.2"><img src="http://lab.webguard.test/image">' : "") +
    '<form action="' +
    (basic ? "http" : "https") +
    '://lab.webguard.test/"><input type=password></form>'
  const records: Partial<Record<RR, string[]>> = {
    MX: ["10 mail.lab.webguard.test."],
    NS: ["ns.lab.webguard.test."],
    TXT: basic ? [] : ["v=spf1 " + (full ? "-all" : "~all")],
    DMARC: basic ? [] : ["v=DMARC1; p=" + (full ? "reject" : "none")],
    CAA: full ? ['0 issue "ca.test"'] : [],
  }
  return { headers, html, records, upgrade: !basic }
}
export async function laboratory(profile: Profile, signal: AbortSignal) {
  const site = fixture(profile)
  const key = await generate([{ name: "commonName", value: labHost }], {
    keyType: "ec",
    algorithm: "sha256",
    extensions: [{ name: "subjectAltName", altNames: [{ type: 2, value: labHost }] }],
  })
  const web = https.createServer({ key: key.private, cert: key.cert }, (req, res) => {
    if (req.url?.startsWith("/dns/")) {
      const rr = req.url.slice(5) as RR
      res.writeHead(200, { "content-type": "application/json" })
      res.end(
        JSON.stringify({
          AD: false,
          Status: 0,
          TC: false,
          Answer: (site.records[rr] || []).map((data) => ({
            name: (rr === "DMARC" ? "_dmarc." : "") + labHost,
            type: typeId[rr],
            data,
          })),
        }),
      )
      return
    }
    res.writeHead(200, site.headers)
    res.end(site.html)
  })
  const plain = http.createServer((_, res) => {
    if (site.upgrade) res.writeHead(301, { Location: "https://" + labHost + "/" })
    res.end()
  })
  function close() {
    for (const s of [web, plain]) {
      s.closeAllConnections()
      s.close()
    }
  }
  try {
    for (const s of [web, plain]) {
      s.listen(0, pin)
      await once(s, "listening")
    }
  } catch (e) {
    close()
    throw e
  }
  function read(path: string, secure = true, version?: "TLSv1.2" | "TLSv1.3"): Promise<Page> {
    const port = ((secure ? web : plain).address() as AddressInfo).port
    return new Promise((ok, fail) => {
      const req = (secure ? https : http).get(
        {
          hostname: pin,
          port,
          path,
          headers: { Host: labHost },
          agent: false,
          signal,
          servername: labHost,
          ca: key.cert,
          minVersion: version,
          maxVersion: version,
        },
        async (res) => {
          try {
            const cert = secure ? peer(res.socket as TLSSocket) : undefined,
              code = res.statusCode!
            ok({
              cert,
              body: await readBounded(res, 65536),
              code,
              chain: [code],
              headers: res.headers,
              url: "https://" + labHost + "/",
            })
          } catch (e) {
            fail(e)
          }
        },
      )
      req.on("error", fail)
    })
  }
  return {
    close,
    page: () => read("/"),
    upgrade: async () => {
      const p = await read("/", false)
      return p.code === 301 && p.headers.location === "https://" + labHost + "/"
    },
    version: async (v: "TLSv1.2" | "TLSv1.3") => (await read("/", true, v)).cert?.protocol === v,
    query: async (_: string, t: RR) => JSON.parse((await read("/dns/" + t)).body!),
  }
}
