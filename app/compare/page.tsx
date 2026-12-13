"use client"
import Link from "next/link"
import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useLang } from "@/components/ui/lang"
import { useApi, Wait } from "@/components/ui/api"
import { fmtDate } from "@/locales/lang"
import { labels, profiles } from "@/locales/labels"
import { categories } from "@/lib/scoring"
import type { Summary, Check } from "@/lib/scoring/model"
import type { Comparison } from "@/lib/reports/compare"
import { Bars } from "@/components/charts/rating"
function Changes({ data }: { data: Comparison }) {
  const { before: a, after: b, compatible, delta, rows } = data
  const { t, l } = useLang()
  function reading(c?: Check) {
    return c ? labels[c.status][l] + " · " + c.value[l] : "–"
  }
  return (
    <>
      <div className="summary">
        {[a, b].map((x) => (
          <Link key={x.id} href={"/report/" + x.id}>
            {x.domain} · v{x.rating.version}
            <strong>
              {x.rating.score ?? "–"} {x.rating.grade}
            </strong>
          </Link>
        ))}
        <div>
          {t("Изменение", "Change")}
          <strong>{delta === null ? "–" : (delta > 0 ? "+" : "") + delta}</strong>
        </div>
      </div>
      {!compatible ? (
        <div className="error">
          {t(
            "Версия или параметры анализа различаются. Рейтинги не сопоставляются.",
            "Versions or settings differ. Scores are not compared.",
          )}
        </div>
      ) : (
        <>
          {delta === null && (
            <p>
              {t(
                "Недостаточно данных для достоверной разницы.",
                "Insufficient coverage for a reliable delta.",
              )}
            </p>
          )}
          <div className="panel two">
            <Bars rating={b.rating} before={a.rating} />
            <dl>
              {categories.map((k) => {
                const x = a.rating.categories[k],
                  y = b.rating.categories[k]
                return (
                  <div key={k}>
                    <dt>{k === "dns" ? "DNS + Email" : labels[k][l]}</dt>
                    <dd>
                      {x ?? "–"} → {y ?? "–"}{" "}
                      {x != null && y != null && " (" + (y > x ? "+" : "") + (y - x) + ")"}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </>
      )}
      <h3>{t("Сертификат и протокол", "Certificate and protocol")}</h3>
      <div className="two panel">
        {[a, b].map((r) => (
          <p key={r.id}>
            {r.cert
              ? [r.cert.issuer, r.cert.protocol, r.cert.cipher, r.cert.from, r.cert.to].join(" · ")
              : labels.unknown[l]}
          </p>
        ))}
      </div>
      {[
        ["fixed", t("Исправлено", "Fixed")],
        ["new", t("Новые недостатки", "New findings")],
        ["changed", t("Другие изменения", "Other changes")],
        ["same", t("Без изменений", "Unchanged")],
      ].map(([k, name]) => {
        const section = rows.filter((row) => row.type === k)
        return (
          <details key={k} className="check" open={k !== "same" && section.length > 0}>
            <summary>
              {name} · {section.length}
            </summary>
            <div>
              {section.map((row) => {
                const x = a.checks.find((c) => c.id === row.id),
                  y = b.checks.find((c) => c.id === row.id)
                return (
                  <div className="diff" key={row.id}>
                    <strong>{(x || y)!.title[l]}</strong>
                    <p>{reading(x)}</p>
                    <p>{reading(y)}</p>
                  </div>
                )
              })}
            </div>
          </details>
        )
      })}
    </>
  )
}
export default function Compare() {
  const { l, t } = useLang(),
    params = useSearchParams()
  const { value, ...hist } = useApi<Summary[]>("history")
  const [before, left] = useState(params.get("before") || ""),
    [after, right] = useState(params.get("after") || "")
  const list = value?.filter((x) => x.rating) ?? []
  const current = list.find((x) => x.id === after) || list[0],
    others = list.filter((x) => x.domain === current?.domain && x.id !== current?.id)
  const old =
    others.find((x) => x.id === before) || others.find((x) => x.created < current.created) || others[0]
  const { value: data, ...loading } = useApi<Comparison>(
    old && current ? "compare?before=" + old.id + "&after=" + current.id : null,
  )
  const option = (x: Summary) => (
    <option value={x.id} key={x.id}>
      {x.domain} · {fmtDate(x.created, l)} · {x.profile && profiles[x.profile][l]} {x.rating?.score}
    </option>
  )
  return (
    <div className="wrap page">
      <h1>
        {t("Сравнение", "Compare")} <i>{t("отчётов", "reports")}</i>
      </h1>
      <p>
        {t(
          "Выберите итоговую проверку и исходный отчёт того же сайта.",
          "Choose the final scan and a baseline report for the same site.",
        )}
      </p>
      {!value ? (
        <Wait {...hist} />
      ) : (
        <>
          {list.length > 0 && (
            <div className="filters two">
              <label>
                {t("До", "Before")}
                <select value={old?.id ?? ""} onChange={(e) => left(e.target.value)} disabled={!old}>
                  {others.map(option)}
                </select>
              </label>
              <label>
                {t("После", "After")}
                <select
                  value={current.id}
                  onChange={(e) => {
                    right(e.target.value)
                    left("")
                  }}
                >
                  {list.map(option)}
                </select>
              </label>
            </div>
          )}
          {!old ? (
            <div className="panel flow">
              <h3>{t("Нужны два отчёта одного сайта", "Two reports for one site required")}</h3>
              <Link className="accent" href="/scan">
                {t("Запустить проверку", "Start scan")} →
              </Link>
            </div>
          ) : data ? (
            <Changes data={data} />
          ) : (
            <Wait {...loading} />
          )}
        </>
      )}
    </div>
  )
}
