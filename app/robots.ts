export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/history", "/report/", "/compare", "/scan"] },
    sitemap: (process.env.APP_ORIGIN || "http://127.0.0.1:3000") + "/sitemap.xml",
  }
}
