import { afterEach, test, expect, vi } from "vitest"
import { Resolver } from "node:dns/promises"
import { EventEmitter } from "node:events"
import { Readable } from "node:stream"
import https from "node:https"
import { page, readProof } from "@/lib/security/network"
afterEach(() => vi.restoreAllMocks())
function controlled(responses: { code: number; location?: string; body?: string }[]) {
  const resolve = vi.spyOn(Resolver.prototype, "resolve4").mockResolvedValue(["1.1.1.1"] as never)
  vi.spyOn(Resolver.prototype, "resolve6").mockResolvedValue([])
  const calls: https.RequestOptions[] = []
  // Capture outgoing options before any connection. The stream only models the protocol reply.
  const fake = (options: https.RequestOptions, callback: (res: Readable) => void) => {
    calls.push(options)
    const req = Object.assign(new EventEmitter(), {
      end: () => {
        const reply = responses.shift()
        if (!reply) throw Error("unexpected request")
        callback(
          Object.assign(Readable.from([Buffer.from(reply.body || "")]), {
            statusCode: reply.code,
            headers: { location: reply.location },
            socket: {
              remoteAddress: "1.1.1.1",
              authorized: true,
              getPeerCertificate: () => ({
                valid_from: "2026-01-01",
                valid_to: "2027-01-01",
                issuer: { CN: "Lab" },
              }),
              getProtocol: () => "TLSv1.3",
              getCipher: () => ({ name: "test" }),
            },
          }),
        )
      },
    })
    return req
  }
  vi.spyOn(https, "request").mockImplementation(fake as unknown as typeof https.request)
  return { calls, resolve }
}
test("a proof fetch uses an address literal, the real name, TLS validation and the fixed file", async () => {
  const { calls } = controlled([{ code: 200, body: "token\n" }])
  expect(await readProof("example.org", AbortSignal.timeout(1000))).toBe("token")
  expect(calls[0]).toMatchObject({
    method: "GET",
    hostname: "1.1.1.1",
    servername: "example.org",
    rejectUnauthorized: true,
    port: 443,
    path: "/.well-known/webguard.txt",
    headers: { Host: "example.org" },
  })
})
test("proof cannot redirect", async () => {
  const { calls } = controlled([{ code: 302, location: "/other", body: "ignored" }])
  expect(await readProof("example.org", AbortSignal.timeout(1000))).toBeNull()
  expect(calls).toHaveLength(1)
})
test("each redirect revalidates DNS and cross-host redirects stop", async () => {
  const { calls, resolve } = controlled([
    { code: 301, location: "/next" },
    { code: 302, location: "https://other.example.org" },
  ])
  expect((await page("example.org", AbortSignal.timeout(1000))).blocked).toBe(true)
  expect(calls).toHaveLength(2)
  expect(resolve).toHaveBeenCalledTimes(2)
})
test("oversized proof rejected", async () => {
  controlled([{ code: 200, body: "a".repeat(513) }])
  await expect(readProof("example.org", AbortSignal.timeout(1000))).rejects.toThrow("size")
})
