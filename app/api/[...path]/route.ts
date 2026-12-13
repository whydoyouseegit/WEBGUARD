import { after, NextRequest } from "next/server"
import { isPublicReview } from "@/config/public-sites"
import { z } from "zod"
import { actor, limit, session } from "@/lib/security/session"
import { hash } from "@/lib/security/secret"
import { verifyInput, scanInput, compareInput, uid } from "@/lib/validation/input"
import { verify } from "@/lib/verification/service"
import { create, execute, change, labEnabled } from "@/workers/jobs"
import { history, progress, report, stats, purge } from "@/lib/database/queries"
import { compare } from "@/lib/reports/compare"
import { Fault, messages } from "@/locales/errors"
import { exportReport } from "@/lib/reports/export"
export const runtime = "nodejs"
export const maxDuration = 90
export const dynamic = "force-dynamic"
async function body(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json") || !req.body)
    throw new Fault("input", 400)
  const reader = req.body.getReader()
  let text = ""
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    if (text.length + value.length > 4096) {
      await reader.cancel()
      throw new Fault("input", 413)
    }
    text += Buffer.from(value).toString("latin1")
  }
  try {
    return JSON.parse(Buffer.from(text, "latin1").toString("utf8")) as unknown
  } catch {
    throw new Fault("input", 400)
  }
}
async function route(req: NextRequest, parts: string[]) {
  const path = parts.join("/"),
    method = req.method,
    post = method === "POST",
    get = method === "GET"
  const query = Object.fromEntries(req.nextUrl.searchParams)
  if (!get && req.headers.get("origin") !== process.env.APP_ORIGIN) throw new Fault("denied", 403)
  if (req.headers.get("sec-fetch-site") === "cross-site") throw new Fault("denied", 403)
  const key = actor(req)
  if (get && path === "stats") {
    await limit(key, "stats", 120)
    return Response.json({ ...(await stats()), lab: labEnabled() })
  }
  const owner = await session(key)
  if (get) await limit(key, "read", 600, owner)
  else await limit(key, "write", 60, owner)
  const json = (data: unknown, status = 200) => Response.json(data, { status })
  if (post && path === "domains/verify") {
    const input = verifyInput.parse(await body(req))
    await limit(hash(input.domain), "verify", 12, owner)
    return json(await verify(owner, input))
  }
  if (post && path === "scans") {
    const input = scanInput.parse(await body(req))
    await limit(key, "start", 24, owner)
    if ("domain" in input && isPublicReview(input.domain, input))
      await limit(hash(input.domain), "public-review", 12, owner)
    const s = await create(owner, input)
    if (process.env.WORKER_MODE !== "external")
      after(async () => {
        await execute(s)
        await purge()
      })
    return json({ id: s.id, state: s.state }, 202)
  }
  if (get && path === "history") return json(await history(owner))
  if (get && path === "compare") {
    const { before, after } = compareInput.parse(query)
    return json(compare(await report(owner, before), await report(owner, after)))
  }
  if (parts[0] === "scans" && parts.length <= 3) {
    const id = uid.parse(parts[1])
    if (get && (!parts[2] || parts[2] === "status")) return json(await progress(owner, id))
    if (get && parts[2] === "results") return json(await report(owner, id))
    if (post && parts[2] === "cancel") return json(await change(owner, id, false))
    if (method === "DELETE" && !parts[2]) return json(await change(owner, id, true))
  }
  if (get && parts[0] === "reports" && parts.length === 3) {
    const ext = z.enum(["json", "csv", "pdf"]).parse(parts[2])
    const language = z.enum(["ru", "en"]).default("ru").parse(query.lang)
    await limit(key, "export", 30, owner)
    return exportReport(await report(owner, uid.parse(parts[1])), ext, language)
  }
  throw new Fault("missing", 404)
}
async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  let res: Response
  try {
    res = await route(req, (await ctx.params).path)
  } catch (e) {
    const f =
      e instanceof Fault ? e : e instanceof z.ZodError ? new Fault("input", 400) : new Fault("service", 503)
    if (f.status >= 500)
      console.error(
        JSON.stringify({
          event: "api_error",
          type: e instanceof Error ? e.name : "unknown",
          code: (e as { code?: string })?.code?.slice(0, 20),
        }),
      )
    const l = req.cookies.get("wg_lang")?.value === "en" ? "en" : "ru"
    res = Response.json({ error: { code: f.code, message: messages[f.code][l] } }, { status: f.status })
  }
  res.headers.set("Cache-Control", "private, no-store")
  res.headers.set("X-Robots-Tag", "noindex, nofollow")
  res.headers.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
  return res
}
export { handle as GET, handle as POST, handle as DELETE }
