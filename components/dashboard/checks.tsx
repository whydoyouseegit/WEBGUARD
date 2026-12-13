"use client"
import { useState } from "react"
import { ChevronDown, ArrowUpRight } from "lucide-react"
import { labels } from "@/locales/labels"
import { policy } from "@/config/scoring"
import { influence, categories } from "@/lib/scoring"
import { issue, statuses, risks, type Check } from "@/lib/scoring/model"
import { useLang } from "../ui/lang"

export function SelectFilter({
  keys,
  title,
  value,
  onChange,
}: {
  keys: (keyof typeof labels)[] | readonly (keyof typeof labels)[]
  title: string
  value: string
  onChange: (k: string) => void
}) {
  const { l } = useLang()
  return (
    <select value={value} aria-label={title} onChange={(e) => onChange(e.target.value)}>
      <option value="">{title}</option>
      {keys.map((k) => (
        <option key={k} value={k}>
          {labels[k][l]}
        </option>
      ))}
    </select>
  )
}
export function CheckDetails({ c }: { c: Check }) {
  const { l, t } = useLang()
  return (
    <details className="check">
      <summary>
        <span className={"tag " + c.status}>{labels[c.status][l]}</span>
        <strong>{c.title[l]}</strong>
        <small>{labels[c.risk][l]}</small>
        <ChevronDown size={18} />
      </summary>
      <div>
        <p>{c.description[l]}</p>
        <dl>
          {[
            [t("Получено", "Observed"), c.value[l]],
            [t("Ожидается", "Expected"), c.expected[l]],
            [t("Основание", "Evidence"), c.evidence[l]],
            [t("Возможные последствия", "Possible impact"), c.impact[l]],
            [t("Рекомендация", "Recommendation"), c.advice[l]],
            [
              t("Группа и вес", "Category and weight"),
              labels[c.category][l] + " · " + c.weight + " / " + policy.weights[c.category] + "%",
            ],
            [t("Время правила", "Rule time"), c.ms + t(" мс", " ms")],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <a className="inline-flex items-center gap-2 accent" href={c.source} target="_blank" rel="noreferrer">
          {t("Первоисточник", "Reference")}
          <ArrowUpRight size={16} />
        </a>
      </div>
    </details>
  )
}
export function Checks({ checks, tab }: { checks: Check[]; tab: string }) {
  const { l, t } = useLang()
  const [query, q] = useState(""),
    [status, s] = useState(""),
    [risk, r] = useState(""),
    [cat, k] = useState(""),
    [sort, o] = useState("risk")
  const rows = checks
    .filter(
      (c) =>
        (tab === "overview" || (tab === "recommendations" && issue(c)) || tab === c.module) &&
        (!cat || c.category === cat) &&
        (!risk || c.risk === risk) &&
        (!status || c.status === status) &&
        (c.title[l] + " " + c.id).toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "risk"
        ? risks.indexOf(a.risk) - risks.indexOf(b.risk)
        : influence(b, checks) - influence(a, checks),
    )
  return (
    <section>
      <h3>
        {tab === "recommendations"
          ? t("Рекомендации", "Recommendations")
          : t("Результаты проверок", "Check results")}{" "}
        · {rows.length}
      </h3>
      <div className="filters">
        <input
          placeholder={t("Поиск по названию", "Search by name")}
          value={query}
          onChange={(e) => q(e.target.value)}
        />
        <SelectFilter
          keys={categories}
          value={cat}
          onChange={k}
          title={t("Все категории", "All categories")}
        />
        <SelectFilter keys={risks} value={risk} onChange={r} title={t("Все риски", "All risks")} />
        <SelectFilter keys={statuses} value={status} onChange={s} title={t("Все статусы", "All statuses")} />
        <select value={sort} onChange={(e) => o(e.target.value)} aria-label={t("Сортировка", "Sort")}>
          <option value="risk">{t("По риску", "By risk")}</option>
          <option value="score">{t("По влиянию на балл", "By score impact")}</option>
        </select>
      </div>
      {rows.length ? (
        rows.map((c) => <CheckDetails c={c} key={c.id} />)
      ) : (
        <p>{t("Нет подходящих результатов.", "No matching results.")}</p>
      )}
    </section>
  )
}
