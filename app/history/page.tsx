"use client"
import { useState } from "react"
import Link from "next/link"
import { Trash2, ArrowUpRight, GitCompareArrows } from "lucide-react"
import { useLang } from "@/components/ui/lang"
import { api, useApi, Wait, ErrorText, codeOf } from "@/components/ui/api"
import { fmtTime, fmtDate } from "@/locales/lang"
import { profiles, stateNames } from "@/locales/labels"
import type { Code } from "@/locales/errors"
import type { Summary } from "@/lib/scoring/model"
export default function History() {
  const { l, t } = useLang()
  const { value, ...loading } = useApi<Summary[]>("history")
  const [query, q] = useState(""),
    [status, s] = useState(""),
    [sort, o] = useState("date"),
    [error, fail] = useState<Code>()
  const visible = value
    ?.filter((x) => x.domain.includes(query.trim().toLowerCase()) && (!status || x.state === status))
    .sort((a, b) =>
      sort === "domain"
        ? a.domain.localeCompare(b.domain)
        : sort === "rating"
          ? (b.rating?.score ?? -1) - (a.rating?.score ?? -1)
          : b.created.localeCompare(a.created),
    )
  async function remove(row: Summary) {
    if (!confirm(t("Удалить отчёт без возможности восстановления?", "Permanently delete this report?")))
      return
    try {
      await api("scans/" + row.id, undefined, "DELETE")
      loading.refresh()
    } catch (e) {
      fail(codeOf(e))
    }
  }
  return (
    <div className="wrap page">
      <div className="row spread">
        <h1>
          {t("История", "Scan")} <i>{t("проверок", "history")}</i>
        </h1>
        <div className="row flex-wrap">
          <Link className="btn" href="/compare">
            <GitCompareArrows size={16} />
            {t("Сравнить", "Compare")}
          </Link>
          <Link href="/scan" className="btn primary">
            {t("Новая проверка", "New scan")}
          </Link>
        </div>
      </div>
      <p>
        {t(
          "Отчёты этой сессии доступны в текущем браузере до удаления данных или окончания срока хранения.",
          "This browser session can access reports until deletion or expiry.",
        )}
      </p>
      <div className="filters">
        <input
          placeholder={t("Найти домен", "Search domains")}
          value={query}
          onChange={(e) => q(e.target.value)}
        />
        <select aria-label={t("Статус", "Status")} value={status} onChange={(e) => s(e.target.value)}>
          <option value="">{t("Все статусы", "All statuses")}</option>
          {(["running", "completed", "cancelled", "failed"] as const).map((x) => (
            <option key={x} value={x}>
              {stateNames[x][l]}
            </option>
          ))}
        </select>
        <select aria-label={t("Сортировка", "Sort")} value={sort} onChange={(e) => o(e.target.value)}>
          <option value="date">{t("Сначала новые", "Newest first")}</option>
          <option value="rating">{t("По рейтингу", "Best score")}</option>
          <option value="domain">{t("По домену", "By domain")}</option>
        </select>
        <button className="btn" onClick={loading.refresh}>
          {t("Обновить", "Refresh")}
        </button>
      </div>
      <ErrorText code={error} />
      {!visible || !value ? (
        <Wait {...loading} />
      ) : visible.length ? (
        visible.map((row) => {
          const last = value.find((x) => x.domain === row.domain && x.created < row.created && x.rating)
          const delta =
            last?.rating?.reliable &&
            row.rating?.reliable &&
            last.rating.version === row.rating.version &&
            JSON.stringify(row.options) === JSON.stringify(last.options)
              ? row.rating.score! - last.rating.score!
              : null
          return (
            <div className="history panel" key={row.id}>
              <div>
                <Link className="row" href={row.rating ? "/report/" + row.id : "/scan?job=" + row.id}>
                  <strong>{row.domain}</strong>
                  <ArrowUpRight size={17} />
                </Link>
                <small>
                  {fmtDate(row.created, l)} {row.profile && " · " + profiles[row.profile][l]}
                </small>
              </div>
              <div>
                <b className="accent">
                  {row.rating?.score ?? "–"} {row.rating?.grade}
                </b>{" "}
                {delta !== null && (
                  <span>
                    {delta > 0 ? "+" : ""}
                    {delta}
                  </span>
                )}
              </div>
              <div>
                {stateNames[row.state][l]}
                <small>
                  {fmtTime(row.duration, l)} · {t("Замечаний", "Findings")} {row.rating?.findings ?? "–"}
                </small>
              </div>
              <div className="row">
                {last && row.rating && (
                  <Link
                    className="btn"
                    aria-label={t("Сравнить с предыдущей", "Compare with previous")}
                    href={"/compare?before=" + last.id + "&after=" + row.id}
                  >
                    <GitCompareArrows size={17} />
                  </Link>
                )}
                {row.state !== "running" && (
                  <button aria-label={t("Удалить", "Delete")} onClick={() => remove(row)} className="btn">
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            </div>
          )
        })
      ) : (
        <div className="panel flow">
          <h3>
            {value.length ? t("Совпадений нет", "No matches") : t("История пока пуста", "No scans yet")}
          </h3>
          <Link className="accent" href="/scan">
            {t("Проверить сайт или открыть стенд", "Review a website or open the lab")} →
          </Link>
        </div>
      )}
    </div>
  )
}
