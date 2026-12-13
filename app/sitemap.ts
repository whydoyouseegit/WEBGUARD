export default function sitemap() {
  return ["", "/about", "/methodology", "/knowledge", "/privacy", "/terms"].map((path) => ({
    url: (process.env.APP_ORIGIN || "http://127.0.0.1:3000") + path,
  }))
}
