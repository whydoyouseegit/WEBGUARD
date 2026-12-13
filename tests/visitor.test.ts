import { test, expect, vi, afterEach } from "vitest"
import { inspect, conclusion, type Inspection } from "@/lib/visitor/check"
import { lookup } from "@/lib/visitor/reputation"
import { buildIndex } from "@/lib/visitor/feed"
import { maxAge } from "@/lib/visitor/index-format"

function parse(input: string, expected = ""): Inspection {
  const result = inspect(input, expected)
  if (typeof result === "string") throw new Error(result)
  return result
}
afterEach(() => vi.unstubAllGlobals())
function fakeList(age = 0) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      async () =>
        new Response(buildIndex("other.example.org\nexample.com\ntest.example.net\n"), {
          headers: { "X-Webguard-Snapshot": new Date(Date.now() - age).toISOString() },
        }),
    )
}
afterEach(() => vi.restoreAllMocks())
test.each([
  "",
  "javascript:alert(1)",
  "https://",
  "ftp://example.com",
  "//example.org",
  "localhost",
  "abc",
  "https://bad host.org",
  "https://example.org/" + "a".repeat(4096),
])("invalid input %s", (input) => expect(inspect(input)).toBe("address"))
test("normalizes the final host and never exports credentials or parameter values", () => {
  const r = parse("https://user:PRIVATE@example.com/login/PRIVATE?token=PRIVATE#PRIVATE")
  expect(r.host).toEqual("example.com")
  expect(r.signals.some((x) => x.level === "stop")).toBe(true)
  expect(JSON.stringify(r)).not.toContain("PRIVATE")
})
test("compares whole labels and recognizes private tenant boundaries", () => {
  expect(parse("shop.example.com", "example.com").signals[0].level).toBe("clear")
  expect(parse("example.com.other.org", "example.com").signals[0].level).toBe("stop")
  expect(parse("myexample.com", "example.com").signals[0].level).toBe("stop")
  expect(parse("a.github.io").base).toBe("a.github.io")
  expect(inspect("example.org", "com")).toBe("expected")
})
test("does not claim HTTPS for bare domains, shows IDNs in ASCII and notices mixed scripts", () => {
  const r = parse("пример.рф")
  expect(r.host).toBe("xn--e1afmkfd.xn--p1ai")
  expect(r.signals.filter((x) => x.level === "review")).toHaveLength(0)
  expect(r.signals.find((x) => x.title.en === "Link protocol")?.level).toBe("neutral")
  expect(parse("exаmple.org").signals.some((x) => x.level === "review")).toBe(true)
})
test("detects redirect parameters, unusual ports and plaintext links", () => {
  const r = parse("http://example.org:8080/?next=https%3A%2F%2Fother.org")
  expect(r.signals.filter((x) => x.level === "review")).toHaveLength(3)
})
test("matches the domain and parents down to the base locally, never sends a host", async () => {
  const fetch = fakeList()
  const signal = AbortSignal.timeout(5000)
  for (const host of ["example.com", "abc.example.com", "x.y.example.com"]) {
    expect(await lookup(host, "example.com", signal)).toMatchObject({
      state: "match",
      matched: "example.com",
    })
  }
  expect((await lookup("example.org", "example.org", signal)).state).toBe("absent")
  expect((await lookup("other.example.org", "example.org", signal)).state).toBe("match")
  expect((await lookup("x.test.example.net", "example.net", signal)).state).toBe("match")
  expect(fetch.mock.calls.every(([url]) => url === "/api/visitor/warnings")).toBe(true)
})
test("old lists and broken responses never produce a clear result", async () => {
  const fetch = fakeList(maxAge + 10000)
  const signal = AbortSignal.timeout(5000)
  expect((await lookup("example.org", "example.org", signal)).state).toBe("unknown")
  fetch.mockResolvedValueOnce(new Response("", { status: 503 }))
  const reputation = await lookup("example.org", "example.org", signal)
  expect(conclusion({ ...parse("example.org"), reputation, checked: "" })).toBe("unknown")
  expect(() => buildIndex("<html>error</html>")).toThrow()
})
test("IP addresses are not checked against the domain feed", async () => {
  const fetch = fakeList()
  const ip = parse("http://127.0.0.1")
  expect(ip.base).toBeNull()
  expect((await lookup(ip.host, ip.base, AbortSignal.timeout(500))).state).toBe("na")
  expect(fetch).not.toHaveBeenCalled()
})
