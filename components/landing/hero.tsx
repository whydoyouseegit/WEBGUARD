"use client"
import {
  ArrowUpRight,
  Globe2,
  ShieldCheck,
  Timer,
  ScanLine,
  ShieldAlert,
  ListChecks,
  LockKeyhole,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useLang } from "../ui/lang"
import { fmtTime } from "@/locales/lang"
import { Headline } from "./headline"
import { Mode, passAddress } from "../scanner/mode"
import { matchPublicSite } from "@/config/public-sites"
import { QuickReview, useQuickReview } from "../scanner/quick-review"

export function Address({
  initial = "",
  visitor = false,
  onEdit,
  onSubmit,
  review,
}: {
  initial?: string
  visitor?: boolean
  onEdit?: (v: string) => void
  onSubmit?: (value: string) => void
  review: ReturnType<typeof useQuickReview>
}) {
  const { t } = useLang(),
    router = useRouter()
  return (
    <form
      className="address"
      onSubmit={(e) => {
        e.preventDefault()
        const name = e.currentTarget.querySelector("input")!.value.trim()
        const site = !visitor && matchPublicSite(name)
        if (site) return void review.start(site)
        if (onSubmit) onSubmit(name)
        else {
          passAddress(name, visitor)
          router.push(visitor ? "/scan?mode=visitor" : "/scan")
        }
      }}
    >
      <Globe2 size={22} />
      <input
        aria-label={visitor ? t("Ссылка или домен", "Link or domain") : t("Адрес сайта", "Site address")}
        defaultValue={initial}
        autoComplete="off"
        onChange={(e) => onEdit?.(e.target.value)}
        required
        maxLength={visitor ? undefined : 260}
        placeholder={visitor ? "https://example.com" : "example.com"}
        inputMode="url"
        autoCapitalize="none"
        spellCheck="false"
      />
      <button className="btn primary" disabled={!!review.pending}>
        {visitor ? t("Проверить ссылку", "Check link") : t("Проверить безопасность", "Check security")}
        <ArrowUpRight size={20} />
      </button>
    </form>
  )
}
type Stats = { completed: number; findings: number; parameters: number; average: number | null }
function StatsRow() {
  const [s, set] = useState<Stats | null | undefined>()
  const { t, l } = useLang()
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then(set)
      .catch(() => set(null))
  }, [])
  const values = [s?.completed, s?.findings, s?.parameters, s?.average == null ? "–" : fmtTime(s.average, l)]
  return (
    <div
      className="stats"
      aria-label={t("Статистика без лабораторных запусков", "Statistics excluding lab scans")}
    >
      {[
        t("Завершено проверок", "Completed scans"),
        t("Выявлено недостатков", "Findings"),
        t("Параметров анализа", "Checks available"),
        t("Среднее время анализа", "Average scan time"),
      ].map((title, i) => {
        const I = [ScanLine, ShieldAlert, ListChecks, Timer][i]
        return (
          <div className="stat texture" key={i}>
            <span className="spark" aria-hidden />
            <b>{s === undefined ? <span className="skeleton" /> : s ? values[i] : "–"}</b>
            <span className="stat-label">
              {title} <I size={15} />
            </span>
            <span className="spark" aria-hidden />
          </div>
        )
      })}
      {s === null && <p>{t("Статистика временно недоступна", "Statistics temporarily unavailable")}</p>}
      <small className="stat-note">
        {t(
          "Статистика сохранённых проверок без лабораторных запусков.",
          "Statistics cover retained scans and exclude lab runs.",
        )}
      </small>
    </div>
  )
}
export function Hero() {
  const { l, t } = useLang()
  const [visitor, switchMode] = useState(false)
  const review = useQuickReview()
  return (
    <>
      <section className="hero">
        <div className="lead">
          <h1>
            <Headline key={l} />
            <span className="tagline">
              {t("вашего ", "for your ")}
              <i>{t("сайта", "website")}</i>
              {t(" начинается здесь.", " starts here.")} <ShieldCheck aria-hidden size={21} />
            </span>
          </h1>
          <p>
            {t(
              "Автоматизированный анализ конфигурации веб-ресурсов. Обнаруживайте недостатки защиты, получайте рекомендации и контролируйте безопасность своего сайта.",
              "Automated website configuration analysis. Find gaps in protection, get recommendations and track your website’s security.",
            )}
          </p>
          <Mode visitor={visitor} change={switchMode} disabled={!!review.pending} />
          <Address visitor={visitor} review={review} />
          <div className="hint">
            <LockKeyhole size={15} />
            {visitor
              ? t(
                  "Без подтверждения домена. Проверяем ссылку в браузере, не открывая сайт.",
                  "No verification needed. The link is checked locally without visiting the site.",
                )
              : t(
                  "Неразрушающая проверка. Только для своих сайтов или с разрешения владельца.",
                  "Read-only checks. Only for your own sites or with permission from the owner.",
                )}
          </div>
          <QuickReview review={review} />
          <a href="#demo" className="demo-link">
            <ShieldCheck size={18} />
            {t("Посмотреть демоотчёт", "View demo report")}
            <ArrowUpRight size={16} />
          </a>
        </div>
        <StatsRow />
      </section>
    </>
  )
}
