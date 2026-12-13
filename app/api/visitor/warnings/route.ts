import { snapshot } from "@/lib/visitor/feed"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"
// This endpoint has no target parameter. Every browser gets the same index.
export async function GET() {
  const list = await snapshot()
  if (!list)
    return Response.json(
      { error: { code: "unavailable", message: "CERT Polska" } },
      { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
    )
  return new Response(list.data, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Cache-Control": "public, max-age=600, s-maxage=600",
      "X-Webguard-Snapshot": new Date(list.modified).toISOString(),
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy": "default-src 'none'",
    },
  })
}
