import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"
import { require as loadTS } from "tsx/cjs/api"
import { renderLow } from "./low-audit.mjs"

const root = fileURLToPath(new URL(".", import.meta.url))
const font = join(root, "../node_modules/@fontsource-variable/unbounded")
// Deliberate configuration errors for a static, account-free teaching fixture.
// The reserved cookie domain and invalid __Host- attributes prevent persistence.
const legacy = {
  "Set-Cookie": "__Host-session=demo; Domain=example.invalid; Path=archive; Max-Age=forever",
  "X-Powered-By": "WebguardRetro/0.8",
  "Access-Control-Allow-Origin": "https://example.invalid, https://archive.invalid",
  "X-Frame-Options": "ALLOW-FROM https://example.invalid",
  "Referrer-Policy": "legacy",
  "Permissions-Policy": "camera=legacy",
  "Cross-Origin-Opener-Policy": "off",
  "Cross-Origin-Resource-Policy": "off",
  "Cross-Origin-Embedder-Policy": "off",
}
const policies = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
}

function contour(high, color) {
  const paths = []
  for (let i = 0; i < 34; i++) {
    const scale = 1 - i * 0.024
    const x = 260 + Math.sin(i / 7) * 18
    const y = 228 - i * 0.7
    const gap = high ? "" : ' stroke-dasharray="310 98 180 33" stroke-dashoffset="' + i * 5 + '"'
    paths.push(
      `<path opacity="${(1 - i / 48).toFixed(2)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 1.6 - 12}) scale(${scale.toFixed(3)})"${gap} d="M0 -187 Q98 -137 182 -124 Q182 104 0 202 Q-182 104 -182 -124 Q-98 -137 0 -187 Z"/>`,
    )
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 470" fill="none" stroke="${color}" stroke-width="2">${paths.join("")}</svg>`
}

for (const profile of ["low", "high"]) {
  const high = profile === "high"
  const color = high ? "#93edca" : "#ffa376"
  const dir = join(root, "wbtest" + profile)
  const out = join(dir, "public")
  mkdirSync(out, { recursive: true })
  const write = (name, data) => writeFileSync(join(out, name), data)
  const headers = { "X-Robots-Tag": "noindex, nofollow", ...(high ? policies : legacy) }
  const config = {
    framework: null,
    outputDirectory: "public",
    headers: [{ source: "/(.*)", headers: Object.entries(headers).map(([key, value]) => ({ key, value })) }],
  }
  writeFileSync(join(dir, "vercel.json"), JSON.stringify(config, null, 2) + "\n")
  for (const subset of ["cyrillic", "latin"])
    copyFileSync(join(font, "files/unbounded-" + subset + "-wght-normal.woff2"), join(out, subset + ".woff2"))
  copyFileSync(join(font, "LICENSE"), join(out, "font-license.txt"))
  copyFileSync(join(root, high ? "style.css" : "low.css"), join(out, "style.css"))
  write("shield.svg", contour(high, color))
  if (!high) {
    const { superLowReport } = loadTS("../lib/scanner/super-low.ts", import.meta.url)
    write("index.html", renderLow(readFileSync(join(root, "low.html"), "utf8"), superLowReport()))
    continue
  }
  const tag = (name, cls, body) => `<${name} class="${cls}">${body}</${name}>`
  const data = [
    ["Разметка", "Семантический HTML"],
    ["Политика контента", "Строгая CSP"],
    ["Встраивание в iframe", "Запрещено"],
  ]
  const rows = data
    .map(([key, value]) => tag("div", "row", tag("dt", "key", key) + tag("dd", "value", value)))
    .join("\n")
  write(
    "index.html",
    `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>WEBGUARD · Стенд HIGH</title>
  <link rel="icon" href="/shield.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
</head>
<body class="${profile}">
  ${tag("header", "top", '<a class="brand" href="https://webguard.daxynpao.com/">WEBGUARD</a><span>Тестовый стенд / 02</span>')}
  ${tag(
    "main",
    "main",
    tag(
      "div",
      "hero",
      tag(
        "div",
        "intro",
        '<span class="domain">wbtesthigh.daxynpao.com</span>' +
          tag("h1", "title", "HIGH") +
          tag(
            "p",
            "summary",
            "Браузер загружает стили, шрифты и изображения только с этого сайта. Скрипты и встраивание страницы запрещены.",
          ),
      ) + '<img width="520" height="470" src="/shield.svg" alt="">',
    ) + tag("dl", "rows", rows),
  )}
  ${tag("footer", "bottom", '<span>Без форм, скриптов и учётных записей</span><a href="https://wbtestlow.daxynpao.com/">Стенд LOW ↗</a>')}
</body>
</html>\n`,
  )
}
