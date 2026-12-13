"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Shield } from "../landing/shield"
import { useLang } from "../ui/lang"
import { stateNames, labels } from "@/locales/labels"
import type { Code } from "@/locales/errors"
import type { Progress } from "@/lib/scoring/model"
import { api, ErrorText, codeOf } from "../ui/api"
import { fmtTime } from "@/locales/lang"
export function ProgressView({ id }: { id: string }) {
  const router = useRouter(),
    { l, t } = useLang()
  const [s, set] = useState<Progress>(),
    [error, fail] = useState<Code>(),
    [attempt, retry] = useState(0)
  const url = "scans/" + encodeURIComponent(id)
  useEffect(() => {
    let alive = true,
      timer: ReturnType<typeof setTimeout>
    async function poll() {
      try {
        const value = await api<Progress>(url + "/status")
        if (!alive) return
        set(value)
        if (value.state === "completed") router.replace("/report/" + value.id)
        else if (value.state === "running") timer = setTimeout(poll, 700)
        else if (value.error) fail(value.error as Code)
      } catch (e) {
        if (alive) fail(codeOf(e))
      }
    }
    poll()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [url, router, attempt])
  const list = s?.modules || [],
    current = list.find((m) => m.state === "running")
  const pct = Math.floor((list.filter((m) => m.state === "completed").length * 100) / (list.length || 1))
  return (
    <div className="narrow">
      {s ? (
        <>
          <h1>{s.domain}</h1>
          <div className="progress panel">
            <Shield active={s.state === "running"} />
            <div>
              <h2>{pct}%</h2>
              <h3 aria-live="polite">
                {stateNames[s.state][l]} {current && " · " + labels[current.name][l]}
              </h3>
              <p>
                {fmtTime(s.duration || Math.max(0, Date.now() - Date.parse(s.created)), l)} ·{" "}
                {t("Проверок", "Checks")} {list.reduce((v, m) => v + m.count, 0)} ·{" "}
                {t("Замечаний", "Findings")} {list.reduce((v, m) => v + m.issues, 0)}
              </p>
              {list.map((m) => (
                <div key={m.name} className="row spread">
                  <strong>{labels[m.name][l]}</strong>
                  <span>{stateNames[m.state as keyof typeof stateNames]?.[l]}</span>
                </div>
              ))}
            </div>
          </div>
          {s.state === "running" ? (
            <button
              className="btn mt-6"
              onClick={async () => {
                try {
                  await api(url + "/cancel", {})
                } catch (e) {
                  if (codeOf(e) !== "state") fail(codeOf(e))
                }
                retry((x) => x + 1)
              }}
            >
              {t("Отменить", "Cancel scan")}
            </button>
          ) : (
            <Link href="/scan" className="btn mt-6">
              {t("Новая проверка", "New scan")}
            </Link>
          )}
        </>
      ) : (
        !error && <div className="skeleton" />
      )}
      {error && (
        <>
          <ErrorText code={error} />
          <button
            className="btn"
            onClick={() => {
              fail(undefined)
              retry((x) => x + 1)
            }}
          >
            {t("Обновить статус", "Refresh status")}
          </button>
        </>
      )}
    </div>
  )
}
