import type { Report } from "../scoring/model"
import type { Lang } from "@/locales/lang"
import { labels } from "@/locales/labels"
function cell(value: string | number) {
  const s = String(value)
  return '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"'
}
export function csv(r: Report, l: Lang) {
  const titles =
    l === "ru"
      ? [
          "Домен",
          "Дата",
          "Методика",
          "Балл",
          "Полнота",
          "Код",
          "Категория",
          "Проверка",
          "Статус",
          "Риск",
          "Вес",
          "Описание",
          "Получено",
          "Ожидается",
          "Основание",
          "Последствия",
          "Рекомендация",
          "Источник",
          "мс",
        ]
      : [
          "Domain",
          "Date",
          "Version",
          "Score",
          "Coverage",
          "ID",
          "Category",
          "Check",
          "Status",
          "Risk",
          "Weight",
          "Description",
          "Value",
          "Expected",
          "Evidence",
          "Impact",
          "Recommendation",
          "Source",
          "ms",
        ]
  return (
    "\ufeff" +
    [
      titles,
      ...r.checks.map((c) => [
        r.domain,
        r.created,
        r.rating.version,
        r.rating.score ?? "",
        r.rating.coverage,
        c.id,
        labels[c.module][l],
        c.title[l],
        labels[c.status][l],
        labels[c.risk][l],
        c.weight,
        c.description[l],
        c.value[l],
        c.expected[l],
        c.evidence[l],
        c.impact[l],
        c.advice[l],
        c.source,
        c.ms,
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  )
}
export async function exportReport(report: Report, format: "csv" | "pdf" | "json", lang: Lang) {
  const data =
    format === "json"
      ? JSON.stringify(report, null, 2)
      : format === "csv"
        ? csv(report, lang)
        : new Uint8Array(await (await import("./pdf")).pdf(report, lang))
  const type = {
    pdf: "application/pdf",
    csv: "text/csv; charset=utf-8",
    json: "application/json; charset=utf-8",
  }
  return new Response(data, {
    headers: {
      "Content-Type": type[format],
      "Content-Disposition": 'attachment; filename="webguard-' + report.id + "-" + lang + "." + format + '"',
    },
  })
}
