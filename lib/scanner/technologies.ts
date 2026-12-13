import { header, type Data } from "./input"
import { check } from "./check"
import { bi as b } from "@/locales/lang"
import type { Report } from "../scoring/model"
export function technologies(d: Data) {
  const list: Report["technologies"] = []
  const server = header(d, "server"),
    html = d.page?.body || "",
    aliases = d.dns.CNAME?.values.join(" ") || ""
  function add(
    condition: boolean,
    name: string,
    via: string,
    confidence: "high" | "medium" | "low" = "medium",
  ) {
    if (condition) list.push({ label: b(name, name), confidence, via })
  }
  for (const s of ["nginx", "Apache", "Caddy", "Microsoft-IIS"])
    add(server.toLowerCase().includes(s.toLowerCase()), s, "Server")
  add(/wp-(content|includes)\//i.test(html), "WordPress", "HTML")
  add(/\/_next\//.test(html) || /Next\.js/i.test(header(d, "x-powered-by")), "Next.js", "HTML / X-Powered-By")
  add(/\/_nuxt\//.test(html), "Nuxt", "HTML")
  add(/\/sites\/default\/files\//.test(html), "Drupal", "HTML", "low")
  add(
    !!header(d, "cf-ray") || /cloudflare/i.test(server + aliases),
    "Cloudflare CDN",
    "CF-Ray / Server / CNAME",
  )
  add(!!header(d, "x-vercel-id") || /vercel-dns/i.test(aliases), "Vercel", "X-Vercel-Id / CNAME")
  add(/cloudfront\.net/i.test(aliases) || !!header(d, "x-amz-cf-id"), "CloudFront CDN", "CNAME / X-Amz-Cf-Id")
  if (header(d, "via"))
    list.push({ label: b("Промежуточный прокси", "Intermediary proxy"), confidence: "low", via: "Via" })
  return {
    list,
    checks: [
      check(
        "tech",
        "headers",
        b("Признаки технологий", "Technology signals"),
        "HTTP / HTML / DNS",
        b("Без влияния на балл", "No score impact"),
        b("Публичные признаки могут быть неточны.", "Public signals may be inaccurate."),
        b("Сверьте с конфигурацией сервера.", "Confirm against server settings."),
        () => [
          d.page ? "na" : "unknown",
          list.map((v) => v.label.en).join(", ") || b("Нет признаков", "No signals"),
        ],
      ),
    ],
  }
}
