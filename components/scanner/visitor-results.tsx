"use client"
import {
  CircleCheck,
  AlertTriangle,
  OctagonAlert,
  Info,
  CircleHelp,
  Download,
  Printer,
  RotateCcw,
} from "lucide-react"
import { conclusion, type VisitorReport, type VisitorLevel } from "@/lib/visitor/check"
import { source } from "@/lib/visitor/index-format"
import { bi, fmtDate } from "@/locales/lang"
import { useLang } from "../ui/lang"
const icons = {
  clear: CircleCheck,
  review: AlertTriangle,
  stop: OctagonAlert,
  unknown: CircleHelp,
  neutral: Info,
}
const titles = {
  stop: bi("Не переходите по ссылке", "Avoid opening this link"),
  review: bi("Проверьте адрес перед переходом", "Review the address first"),
  clear: bi("Явных признаков подмены не найдено", "No obvious signs of deception"),
  unknown: bi("Проверка неполная", "Partial check"),
  neutral: bi("Сведения о ссылке", "Link details"),
}
const caution = bi(
  "Список предупреждений не охватывает все угрозы. Содержимое сайта, его сертификат и фактические перенаправления не проверялись.",
  "The warning list cannot cover every threat. Website content, certificates and actual redirects were not assessed.",
)
function download(r: VisitorReport) {
  const file = new Blob(
    [JSON.stringify({ type: "visitor", ...r, conclusion: titles[conclusion(r)], source, caution }, null, 2)],
    { type: "application/json" },
  )
  const a = document.createElement("a")
  a.href = URL.createObjectURL(file)
  a.download = "webguard-link.json"
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export function VisitorResults({ report: r, reset }: { report: VisitorReport; reset: () => void }) {
  const { l, t } = useLang()
  const status = conclusion(r),
    Icon = icons[status],
    rep = r.reputation
  const prefix = r.base ? r.host.slice(0, -r.base.length) : ""
  const warningLevel: VisitorLevel =
    rep.state === "match" ? "stop" : rep.state === "absent" ? "neutral" : "unknown"
  const warningText =
    rep.state === "match"
      ? t("В списке предупреждений найден домен ", "The warning list includes ") + rep.matched
      : rep.state === "absent"
        ? t("Совпадений в списке предупреждений не найдено.", "No match in the warning list.")
        : rep.state === "na"
          ? t(
              "Список содержит домены. Для IP-адреса сверка недоступна.",
              "This list covers domain names. IP addresses cannot be matched.",
            )
          : t(
              "Свежий список недоступен. Сверить домен не удалось.",
              "A recent list is unavailable. The domain could not be checked.",
            )
  const WarningIcon = icons[warningLevel]
  const reason = rep.state === "match" ? warningText : r.signals.find((s) => s.level === status)?.detail[l]

  return (
    <section className="visitor-result" aria-live="polite">
      <div className={"panel texture visitor-summary " + status}>
        <div className="row">
          <Icon size={28} />
          <h3>{titles[status][l]}</h3>
        </div>
        <div className="actual-host" dir="ltr">
          <span>{prefix}</span>
          <b>{r.base ?? r.host}</b>
        </div>
        <small>
          {t("Адрес назначения", "Destination host")} · {fmtDate(r.checked, l)}
        </small>
        {(status === "stop" || status === "review") && reason && <p className="mt-4">{reason}</p>}
      </div>
      <div className="panel visitor-list">
        <div className={"observation " + warningLevel}>
          <WarningIcon size={21} />
          <div>
            <strong>
              <a target="_blank" rel="noreferrer" href={source}>
                CERT Polska ↗
              </a>
            </strong>
            <p>{warningText}</p>
            {"modified" in rep && (
              <small>
                {t("Список от ", "List dated ")}
                {fmtDate(rep.modified, l)}
              </small>
            )}
          </div>
        </div>
        {r.signals.map((s) => {
          const I = icons[s.level]
          return (
            <div key={s.title.en} className={"observation " + s.level}>
              <I size={21} />
              <div>
                <strong>{s.title[l]}</strong>
                <p>{s.detail[l]}</p>
              </div>
            </div>
          )
        })}
      </div>
      <p>{caution[l]}</p>
      <div className="row flex-wrap visitor-actions">
        <button className="btn primary" onClick={reset}>
          <RotateCcw size={17} />
          {t("Проверить другую ссылку", "Check another link")}
        </button>
        <button className="btn" onClick={() => download(r)}>
          <Download size={17} />
          JSON
        </button>
        <button className="btn" onClick={() => window.print()}>
          <Printer size={17} />
          {t("Печать", "Print")}
        </button>
      </div>
    </section>
  )
}
