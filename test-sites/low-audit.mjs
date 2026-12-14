import { load } from "cheerio"

// Check the local page at build time. These findings are separate from Security Score.
export function auditMarkup(html) {
  const $ = load(html)
  const ids = $("[id]")
    .toArray()
    .map((node) => node.attribs.id)
  const targets = new Set(ids)
  const headings = $("h1,h2,h3,h4,h5,h6")
    .toArray()
    .map((node) => Number(node.name[1]))
  const findings = [
    ["Нет основного заголовка H1", !$("h1").length],
    ["Нет области основного содержимого", !$("main, [role=main]").length],
    [
      "Пропущены уровни заголовков",
      headings.filter((level, i) => i > 0 && level > headings[i - 1] + 1).length,
    ],
    ["Повторяются идентификаторы элементов", ids.length - targets.size],
    ["Лишние описания страницы", Math.max(0, $('meta[name="description"]').length - 1)],
    ["У картинок нет атрибута alt", $("img:not([alt])").length],
    [
      "Ссылки на отсутствующие разделы",
      $('a[href^="#"]').filter((_, node) => !targets.has(node.attribs.href.slice(1))).length,
    ],
    [
      "Подписи ссылаются на отсутствующие поля",
      $("label[for]").filter((_, node) => !targets.has(node.attribs.for)).length,
    ],
    [
      "Даты с неверным форматом",
      $("time[datetime]").filter((_, node) => Number.isNaN(Date.parse(node.attribs.datetime))).length,
    ],
    ["Устаревшие теги оформления", $("font, center, big, strike").length],
    [
      "Устаревшие атрибуты таблицы",
      $("[cellpadding]").length + $("[cellspacing]").length + $("[valign]").length,
    ],
  ]
  return findings.filter(([, count]) => count).map(([label, count]) => ({ label, count: Number(count) }))
}

export function renderLow(html, report) {
  const findings = auditMarkup(html)
  const list = findings.map(({ label, count }) => `<li>${label} <b>×${count}</b></li>`).join("\n")
  const { rating, checks } = report
  const critical = checks.filter((row) => row.risk === "critical").length
  return html
    .replace("<!-- score -->", `${rating.score}/100 · ${rating.grade}`)
    .replace("<!-- issues -->", `Замечаний ${rating.findings} · Критических ${critical}`)
    .replace("<!-- count -->", String(findings.length))
    .replace("<!-- findings -->", list)
}
