import type { NextConfig } from "next"
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ["pg", "@react-pdf/renderer", "cheerio", "selfsigned"],
  outputFileTracingIncludes: { "/api/**": ["./fonts/*.ttf"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "no-referrer",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Cross-Origin-Opener-Policy": "same-origin",
          "Cross-Origin-Resource-Policy": "same-origin",
          "Strict-Transport-Security": "max-age=31536000",
        }).map(([key, value]) => ({ key, value })),
      },
    ]
  },
}
export default config
