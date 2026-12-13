import { expect, test, vi, afterEach } from "vitest"
import { Resolver } from "node:dns/promises"
import { normalize, scanInput } from "@/lib/validation/input"
import { publicIP, destination, checkedAddress, resolvePublic } from "@/lib/security/network"
import * as net from "@/lib/security/network"
import { parseRecords } from "@/lib/scanner/dns"
import { confirm, proof } from "@/lib/verification/proof"
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})
test.each([
  "127.0.0.1",
  "127.1",
  "0177.0.0.1",
  "0x7f000001",
  "http://[::1]",
  "http://localhost",
  "a.local",
  "ftp://example.com",
  "http://site.ru:443",
  "https://site.ru:80",
  "example.com:3030",
  "user@example.com",
  "site.ru?x=y",
  "site.ru/private",
  "file:///c:/",
  "site.ru\\@example.org",
  "https://%31%32%37.1",
  "169.254.169.254",
  "foo.test",
  "host.internal",
])("rejects %s", (v) => expect(normalize(v)).toBeNull())
test.each([
  "0.0.0.0",
  "10.3.4.5",
  "172.16.0.2",
  "192.168.3.4",
  "100.64.1.1",
  "127.0.0.1",
  "169.254.169.254",
  "192.0.2.1",
  "203.0.113.1",
  "198.18.0.1",
  "255.255.255.255",
  "224.0.0.1",
  "168.63.129.16",
  "::",
  "::1",
  "fc00::1",
  "fe80::a",
  "::ffff:127.0.0.1",
  "2001:db8::abcd",
  "64:ff9b::a00:1",
  "2002:7f00:1::",
  "3fff::12",
  "ff00::1",
])("non-public IP %s", (ip) => expect(publicIP(ip)).toBe(false))
test("canonical names and global addresses", () => {
  expect(normalize("https://ПРИМЕР.РФ:443/")).toBe("xn--e1afmkfd.xn--p1ai")
  expect(normalize("http://WWW.Example.com:80")).toBe("www.example.com")
  expect(publicIP("2606:4700:4700::1111")).toBe(true)
  expect(checkedAddress(["1.1.1.1"])).toBe("1.1.1.1")
  expect(() => checkedAddress(["1.1.1.1", "::1"])).toThrow()
  expect(scanInput.safeParse({ profile: "partial", domain: "example.org" }).success).toBe(false)
})
test("reject DNS changes and mixed families", async () => {
  vi.spyOn(Resolver.prototype, "resolve4").mockResolvedValue(["1.1.1.1"] as never)
  vi.spyOn(Resolver.prototype, "resolve6")
    .mockResolvedValueOnce([])
    .mockResolvedValue(["::1"] as never)
  await expect(resolvePublic("example.org")).resolves.toBe("1.1.1.1")
  await expect(resolvePublic("example.org")).rejects.toThrow("blocked")
})
test.each([
  "https://elsewhere.org",
  "https://example.org:8080",
  "https://name@example.org",
  "file:///tmp",
  "https://127.0.0.1",
])("redirect rejected %s", (v) => expect(() => destination(new URL(v), "example.org")).toThrow())
test("DNS truncation, errors and no data remain distinct", () => {
  const valid = { Status: 0, TC: false, AD: false, Answer: [] }
  expect(parseRecords(valid, "MX", "example.org")?.values).toEqual([])
  expect(parseRecords({ ...valid, Status: 2 }, "MX", "example.org")).toBeUndefined()
  expect(parseRecords({ ...valid, TC: true }, "MX", "example.org")).toBeUndefined()
})
test("challenge is bound to the exact method, domain and session", async () => {
  vi.stubEnv("SESSION_SECRET", "a".repeat(36))
  const a = proof("id", "one", "example.org", "dns")
  for (const args of [
    ["two", "example.org", "dns"],
    ["one", "www.example.org", "dns"],
    ["one", "example.org", "file"],
  ])
    expect(proof("id", ...(args as [string, string, string])).token).not.toBe(a.token)
  vi.spyOn(Resolver.prototype, "resolveTxt").mockResolvedValue([[a.token.slice(0, 8), a.token.slice(8)]])
  expect(await confirm("example.org", "dns", a.token)).toBe(true)
  vi.spyOn(net, "readProof").mockResolvedValue("different")
  expect(await confirm("example.org", "file", a.token)).toBe(false)
})
