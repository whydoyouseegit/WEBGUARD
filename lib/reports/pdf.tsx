import React from "react"
import { Document, Page, View, Text, Link, Font, StyleSheet, renderToBuffer } from "@react-pdf/renderer"
import path from "node:path"
import { fmtDate, fmtTime, type Lang } from "@/locales/lang"
import { profiles, labels, disclaimer } from "@/locales/labels"
import { modules, policy } from "@/config/scoring"
import { issue, type Report } from "@/lib/scoring/model"
import { categories } from "../scoring"
Font.register({
  family: "Noto",
  fonts: [
    { src: path.join(process.cwd(), "fonts/NotoSans-Regular.ttf") },
    { src: path.join(process.cwd(), "fonts/NotoSans-Bold.ttf"), fontWeight: 700 },
  ],
})
const css = StyleSheet.create({
  page: {
    fontFamily: "Noto",
    paddingHorizontal: 40,
    paddingVertical: 55,
    color: "#242135",
    fontSize: 9,
    lineHeight: 1.55,
  },
  head: { position: "absolute", top: 20, left: 40, right: 40, fontWeight: 700, color: "#5a459d" },
  end: { position: "absolute", bottom: 21, right: 40, color: "#5a516d" },
  hero: { backgroundColor: "#231d35", color: "#f7f6ff", padding: 24, borderRadius: 10, marginBottom: 15 },
  score: { fontSize: 32, lineHeight: 1.55, marginVertical: 6, fontWeight: 700, color: "#cbb9ff" },
  title: { fontSize: 15, lineHeight: 1.4, fontWeight: 700, marginBottom: 6, marginTop: 10 },
  row: { paddingVertical: 7, borderBottomWidth: 0.6, borderBottomColor: "#dbd7e6" },
  strong: { fontWeight: 700 },
  link: { color: "#5b469c", fontSize: 8 },
})
export function pdf(r: Report, l: Lang) {
  const t = (ru: string, en: string) => (l === "ru" ? ru : en),
    a = r.rating
  const references = [...new Set(r.checks.map((c) => c.source))]
  return renderToBuffer(
    <Document title={"WEBGUARD · " + r.domain} language={l}>
      <Page size="A4" style={css.page}>
        <Text fixed style={css.head}>
          WEBGUARD / {r.domain} · {fmtDate(r.created, l)} · v{a.version}
        </Text>
        <Text
          fixed
          style={css.end}
          render={({ pageNumber, totalPages }) => pageNumber + " / " + totalPages}
        />
        <View style={css.hero}>
          <Text>
            {r.profile
              ? t("Демонстрационные данные", "Demo data") + " · " + profiles[r.profile][l]
              : t("Анализ конфигурации", "Configuration review")}
          </Text>
          <Text style={{ fontSize: 22, lineHeight: 1.5, fontWeight: 700 }}>{r.domain}</Text>
          <Text style={css.score}>
            {a.score ?? "–"} / 100 {a.grade ?? t("Предварительно", "Provisional")}
          </Text>
          <Text>
            {t("Полнота", "Coverage")} {a.coverage}% ({a.known}/{a.total}) · {fmtTime(r.duration, l)} ·{" "}
            {r.checks.length} {t("результатов", "results")}
          </Text>
          <Text>
            {t("Пройдено", "Passed")} {r.checks.filter((c) => c.status === "passed").length} ·{" "}
            {t("Замечаний", "Findings")} {a.findings}
          </Text>
        </View>
        {r.cert && (
          <Text>
            {r.cert.issuer} · {r.cert.protocol} · {r.cert.from.slice(0, 10)} / {r.cert.to.slice(0, 10)}
          </Text>
        )}
        <Text style={css.title}>{t("Оценка по категориям", "Category scores")}</Text>
        {categories.map((k) => (
          <Text key={k} style={css.row}>
            {k === "dns" ? "DNS + Email" : labels[k][l]} · {policy.weights[k]}% / {a.categories[k] ?? "–"}
          </Text>
        ))}
        <Text style={css.title}>{t("Обнаруженные недостатки", "Findings")}</Text>
        <Text>
          {r.checks
            .filter(issue)
            .map((c) => c.title[l])
            .join(", ") || t("Нет замечаний", "No findings")}
        </Text>
        <Text style={css.title}>{t("Методика и ограничения", "Method and limitations")}</Text>
        <Text>
          {t(
            "Категории объединяются по весам. Пройдена = 1, частично = 0,5, недостаток = 0.",
            "Weighted categories use pass = 1, partial = 0.5 and fail = 0.",
          )}{" "}
          {t(
            "Пропуски исключаются, неизвестные уменьшают полноту. При критическом сбое максимум 29. Проверены публичные настройки одной страницы.",
            "Skipped checks are excluded, unknowns reduce coverage. Critical failures cap the score at 29. Scope is one public page.",
          )}{" "}
          {disclaimer[l]}
        </Text>
        {modules.map((m) => (
          <View key={m} break>
            <Text style={css.title}>{labels[m][l]}</Text>
            {r.checks
              .filter((c) => c.module === m)
              .map((c) => (
                <View key={c.id} wrap={false} style={css.row}>
                  <Text style={{ fontWeight: 700, color: issue(c) ? "#923516" : "#382d5c" }}>
                    {c.title[l]} · {labels[c.status][l]} / {labels[c.risk][l]} [
                    {references.indexOf(c.source) + 1}]
                  </Text>
                  <Text>
                    {c.description[l]} · {t("Вес", "Weight")} {c.weight}
                  </Text>
                  <Text>
                    {t("Получено", "Observed")} {c.value[l].replaceAll("→", "->")} /{" "}
                    {t("Ожидается", "Expected")} {c.expected[l].replaceAll("→", "->").replaceAll("≥", ">=")}
                  </Text>
                  {c.evidence[l] !== c.value[l] && <Text>{c.evidence[l]}</Text>}
                  <Text>{c.impact[l]}</Text>
                  <Text>
                    {t("Рекомендация", "Advice")} {c.advice[l]}
                  </Text>
                </View>
              ))}
          </View>
        ))}
        <Text style={css.title} minPresenceAhead={45}>
          {t("Использованные источники", "References")}
        </Text>
        {references.map((url, i) => (
          <Link style={css.link} key={url} src={url}>
            [{i + 1}] {url}
          </Link>
        ))}
      </Page>
    </Document>,
  )
}
