"use client"
import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useLang } from "@/components/ui/lang"
import { groups, articles } from "@/locales/articles"
import { sources } from "@/config/sources"
export default function Knowledge() {
  const { l, t } = useLang(),
    params = useSearchParams()
  const [query, q] = useState(""),
    [category, filter] = useState(""),
    [id, choose] = useState(params.get("article"))
  const matches = articles.filter(
    (a) =>
      (!category || a.group === category) &&
      [a.title, ...a.body].some((x) => x[l].toLowerCase().includes(query.trim().toLowerCase())),
  )
  const current = matches.find((a) => a.id === id) || matches[0]
  return (
    <div className="wrap page">
      <h1>
        {t("База", "Knowledge")} <i>{t("знаний", "base")}</i>
      </h1>
      <div className="filters">
        <input
          type="search"
          placeholder={t("Поиск по статьям", "Search articles")}
          value={query}
          onChange={(e) => q(e.target.value)}
        />
        <select
          aria-label={t("Категория", "Category")}
          value={category}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">{t("Все категории", "All categories")}</option>
          {Object.entries(groups).map(([k, v]) => (
            <option key={k} value={k}>
              {v[l]}
            </option>
          ))}
        </select>
      </div>
      {current ? (
        <div className="knowledge">
          <aside aria-label={t("Оглавление", "Contents")}>
            {matches.map((a) => (
              <button
                key={a.id}
                aria-current={current === a}
                onClick={() => {
                  choose(a.id)
                  history.replaceState(null, "", "?article=" + a.id)
                }}
              >
                {a.title[l]}
              </button>
            ))}
          </aside>
          <article className="panel">
            <h2>{current.title[l]}</h2>
            {current.body.map((p, i) => (
              <p key={i}>{p[l]}</p>
            ))}
            <a target="_blank" rel="noreferrer" href={current.url}>
              {t("Первоисточник", "Reference")} ↗
            </a>
            {current.id === "email" && (
              <div className="row">
                <a href={sources.spf}>SPF</a>
                <a href={sources.dkim}>DKIM</a>
              </div>
            )}
          </article>
        </div>
      ) : (
        <p>{t("Статьи не найдены.", "No matching articles.")}</p>
      )}
    </div>
  )
}
