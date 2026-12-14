"use client"
import { useState } from "react"
import Link from "next/link"
import { Printer, ChevronDown, Download, RefreshCw, GitCompareArrows, FlaskConical } from "lucide-react"
import type { Report } from "@/lib/scoring/model"
import { matchPublicSite } from "@/config/public-sites"
import { modules, policy } from "@/config/scoring"
import { fmtDate, fmtTime } from "@/locales/lang"
import { labels, profiles, disclaimer } from "@/locales/labels"
import { useLang } from "../ui/lang"
import { Ring, Bars, Risks } from "../charts/rating"
import { SuperLowLink } from "../scanner/super-low-link"
import { Checks } from "./checks"

export function Overview({ report: r, simulation = false }: { report: Report; simulation?: boolean }) {
  const { l, t } = useLang(),
    a = r.rating
  return (
    <>
      <div className="dashgrid">
        <div className="panel texture">
          <h3>Security Score</h3>
          <Ring rating={a} />
          <div className="text-center">
            {!a.reliable
              ? t("Мало данных", "Limited data")
              : a.coverage >= policy.highCoverage
                ? t("Высокая полнота", "High coverage")
                : t("Средняя полнота", "Moderate coverage")}
          </div>
        </div>
        <div className="panel">
          <h3>{t("Категории", "Categories")}</h3>
          <Bars rating={a} />
        </div>
        <div className="panel">
          <h3>
            {t("Риски", "Risk levels")} · {a.findings}
          </h3>
          <Risks report={r} />
        </div>
      </div>
      <div className="summary">
        {[
          [t("Полнота", "Coverage"), a.coverage + "% · " + a.known + "/" + a.total],
          [t("Пройдено", "Passed"), r.checks.filter((c) => c.status === "passed").length],
          simulation
            ? [t("Критических", "Critical"), r.checks.filter((c) => c.risk === "critical").length]
            : [t("Время", "Duration"), fmtTime(r.duration, l)],
          [t("Методика", "Method"), "v" + a.version],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      {a.capped && a.raw !== a.score && (
        <p className="error">
          {t("Балл ограничен из-за критического недостатка.", "Critical finding limits the score.")}
        </p>
      )}
      <p>
        {simulation
          ? t(
              "Балл рассчитан по обычным правилам WEBGUARD на учебных данных.",
              "WEBGUARD applied the standard scoring rules to simulated data.",
            )
          : disclaimer[l]}{" "}
        <Link className="accent" href="/methodology">
          {t("Методика расчёта", "Scoring method")}
        </Link>
      </p>
    </>
  )
}
export function Dashboard({ report: r, mode }: { report: Report; mode: "live" | "demo" | "super-low" }) {
  const { l, t } = useLang()
  const simulation = mode === "super-low"
  const tabs = ["overview", ...modules, "recommendations"] as const
  const [tab, set] = useState<(typeof tabs)[number]>("overview"),
    [exp, show] = useState(false)
  const overview = tab === "overview"
  return (
    <div className={simulation ? "dashboard simulation" : "dashboard"}>
      {simulation ? (
        <p className="row simulation-label">
          <FlaskConical aria-hidden size={19} />
          <span>
            {t("Учебная симуляция", "Training simulation")} · <span>{r.domain}</span>
          </span>
        </p>
      ) : (
        <p>
          {r.profile && (
            <span className="accent">
              {t("Демонстрационные данные", "Demo data")} · {profiles[r.profile][l]} ·{" "}
            </span>
          )}
          {fmtDate(r.created, l)}
        </p>
      )}
      <div className="row spread">
        <h1>{simulation ? "SUPER LOW" : r.domain}</h1>
        {mode === "live" && (
          <div className="row flex-wrap">
            <Link href={"/scan?repeat=" + r.id} className="btn">
              <RefreshCw size={16} />
              {t("Повторить", "Repeat")}
            </Link>
            <Link href={"/compare?after=" + r.id} className="btn">
              <GitCompareArrows size={16} />
              {t("Сравнить", "Compare")}
            </Link>
            <button className="btn primary" onClick={() => show(!exp)} aria-expanded={exp}>
              <Download size={17} />
              {t("Экспорт", "Export")}
            </button>
            <button
              className="btn"
              aria-label={t("Печать", "Print")}
              onClick={() => {
                set("overview")
                requestAnimationFrame(() => window.print())
              }}
            >
              <Printer size={16} />
            </button>
          </div>
        )}
      </div>
      {simulation && (
        <p className="simulation-note">
          {t(
            "Три ошибки сертификата разобраны на отдельных примерах. Ответы сервера и DNS вымышлены. Запросов к публичному стенду LOW нет.",
            "The three certificate errors come from separate examples. Server and DNS responses are fictional. This simulation never contacts the public LOW site.",
          )}
        </p>
      )}
      {mode === "live" && matchPublicSite(r.domain)?.name === "LOW" && (
        <div className="row flex-wrap">
          <SuperLowLink />
          <a className="btn" href={`https://${r.domain}/#markup`} target="_blank" rel="noreferrer">
            {t("Ошибки разметки LOW", "LOW markup issues")} ↗
          </a>
        </div>
      )}
      {exp && (
        <div className="row justify-end mb-5">
          {["pdf", "csv", "json"].map((ext) => (
            <a key={ext} download href={`/api/reports/${r.id}/${ext}?lang=${l}`} className="btn">
              {ext.toUpperCase()}
            </a>
          ))}
        </div>
      )}
      <div className="tabs">
        {tabs.map((k) => (
          <button key={k} aria-pressed={tab === k} onClick={() => set(k)}>
            {labels[k][l]}
          </button>
        ))}
      </div>
      {overview && <Overview report={r} simulation={simulation} />}
      {(overview || tab === "ssl") && r.cert && (
        <details className="check" open={!overview}>
          <summary>
            SSL/TLS · {r.cert.issuer}
            <span />
            <ChevronDown />
          </summary>
          <div>
            <p>
              {r.cert.protocol} · {r.cert.cipher}
            </p>
            <p>
              {fmtDate(r.cert.from, l)} → {fmtDate(r.cert.to, l)}
            </p>
            <p>{r.checks.find((c) => c.id === "versions")?.value[l]}</p>
          </div>
        </details>
      )}
      {(overview || tab === "technologies" || tab === "dns") && (
        <details className="check" open={!overview}>
          <summary>
            {t("Технические сведения", "Technical information")}
            <span />
            <ChevronDown />
          </summary>
          <div>
            <h4>{t("Признаки технологий и уверенность", "Technology signals and confidence")}</h4>
            {r.technologies.length ? (
              r.technologies.map((v) => (
                <p key={v.label.en}>
                  {v.label[l]} · {v.via} · {labels[v.confidence][l]}
                </p>
              ))
            ) : (
              <p>{t("Признаков нет", "No signals")}</p>
            )}
            <dl>
              {["A", "AAAA", "CNAME", "MX", "NS", "TXT", "CAA", "DS", "DNSKEY"].map((k) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    {r.records[k]?.join(", ") ?? labels.unknown[l]}
                    {r.records[k]?.length === 0 && "0"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </details>
      )}
      {overview && r.rating.findings > 0 && (
        <div className="panel">
          <h3>{t("Первые шаги", "First steps")}</h3>
          {r.checks
            .filter((c) => ["failed", "partial", "warning"].includes(c.status))
            .slice(0, 3)
            .map((c) => (
              <p key={c.id}>
                <b>{c.title[l]}</b> · {c.advice[l]}
              </p>
            ))}
          <button className="accent mt-4" onClick={() => set("recommendations")}>
            {t("Все рекомендации", "All recommendations")} →
          </button>
        </div>
      )}
      <Checks key={tab} checks={r.checks} tab={tab} />
    </div>
  )
}
