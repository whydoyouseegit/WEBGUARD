import { NextRequest, NextResponse } from "next/server"
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const dev = process.env.NODE_ENV === "development"
  const policy = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${dev ? "'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' ${dev ? "ws:" : ""}; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'`
  const headers = new Headers(request.headers)
  headers.set("Content-Security-Policy", policy)
  const res = NextResponse.next({ request: { headers } })
  res.headers.set("Content-Security-Policy", policy)
  return res
}
export const config = { matcher: ["/((?!api/|_next/|.*\\..*).*)"] }
