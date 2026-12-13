"use client"
import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Mode, passAddress, takeAddress } from "./mode"
import { Visitor } from "./visitor"
import { matchPublicSite } from "@/config/public-sites"
import { QuickReview, useQuickReview } from "./quick-review"
import Link from "next/link"
import { ArrowRight, Copy, FlaskConical, ShieldCheck } from "lucide-react"
import type { Options, Profile } from "@/lib/validation/input"
import type { Summary } from "@/lib/scoring/model"
import type { Code } from "@/locales/errors"
import { fmtDate } from "@/locales/lang"
import { profiles } from "@/locales/labels"
import { Address } from "../landing/hero"
import { api, codeOf, ErrorText } from "../ui/api"
import { useLang } from "../ui/lang"
type Challenge = {
  verified: boolean
  domain: string
  method: "dns" | "file"
  expires: string
  challenge: string
  location: string
  token: string
}
export function Setup({ repeat }: { repeat?: string }) {
  const { t, l } = useLang(),
    router = useRouter()
  const visitor = useSearchParams().get("mode") === "visitor"
  const review = useQuickReview()
  const draft = useRef("")
  const [host, set] = useState(""),
    [proof, challenge] = useState<Challenge>(),
    [error, fail] = useState<Code>(),
    [busy, wait] = useState(false),
    [lab, enable] = useState(false),
    [copied, mark] = useState(false)
  const [options, configure] = useState<Options>({ mail: "auto", purpose: "public" })
  const [again, select] = useState<Profile | null>(null)
  useEffect(() => {
    if (visitor) return
    let alive = true
    api<{ lab: boolean }>("stats")
      .then((d) => {
        if (alive) enable(d.lab)
      })
      .catch(() => {})
    if (repeat)
      api<Summary>("scans/" + encodeURIComponent(repeat))
        .then((r) => {
          if (!alive) return
          configure(r.options)
          if (r.profile) select(r.profile)
          else set(r.domain)
        })
        .catch((e) => fail(codeOf(e)))
    else {
      const input = takeAddress(false)
      if (input) set(input)
    }
    return () => {
      alive = false
    }
  }, [repeat, visitor])
  async function perform(task: () => Promise<void>) {
    if (busy) return
    wait(true)
    fail(undefined)
    try {
      await task()
    } catch (e) {
      fail(codeOf(e))
      if (["expired", "proof"].includes(codeOf(e))) challenge(undefined)
    } finally {
      wait(false)
    }
  }
  function verify(method: "dns" | "file", check = false) {
    perform(async () => {
      const r = await api<Challenge>("domains/verify", {
        domain: host,
        method,
        challenge: check ? proof?.challenge : undefined,
      })
      set(r.domain)
      challenge(r)
      mark(false)
    })
  }
  function run(profile?: Profile) {
    perform(async () => {
      const data = await api<{ id: string }>("scans", profile ? { profile } : { domain: host, ...options })
      router.push("/scan?job=" + data.id)
    })
  }
  return (
    <div className="narrow">
      <h1>
        {visitor ? (
          <>
            {t("Проверка", "Link")} <i>{t("ссылки", "check")}</i>
          </>
        ) : (
          <>
            {t("Анализ", "Website")} <i>{t("сайта", "review")}</i>
          </>
        )}
      </h1>
      <Mode
        visitor={visitor}
        disabled={busy || !!review.pending}
        change={(next) => {
          if (next === visitor) return
          if (next && (host || draft.current)) passAddress(host || draft.current, true)
          window.history.replaceState(null, "", next ? "/scan?mode=visitor" : "/scan")
        }}
      />
      {!host || visitor ? <QuickReview review={review} disabled={busy} /> : null}
      {visitor ? (
        <Visitor />
      ) : (
        <>
          <p>
            {t(
              "Для анализа другого сайта подтвердите доступ к его домену. Проверяется главная страница.",
              "To review another site, verify access to its domain. The review covers the homepage.",
            )}
          </p>
          {!host ? (
            <Address
              review={review}
              onSubmit={set}
              onEdit={(v) => {
                draft.current = v
              }}
            />
          ) : (
            <section className="panel flow">
              <div className="row spread">
                <h3>{host}</h3>
                <button
                  className="accent"
                  disabled={busy}
                  onClick={() => {
                    draft.current = ""
                    set("")
                    challenge(undefined)
                    fail(undefined)
                  }}
                >
                  {t("Изменить", "Change")}
                </button>
              </div>
              {matchPublicSite(host) ? (
                <QuickReview review={review} disabled={busy} />
              ) : !proof?.verified ? (
                <>
                  <p>
                    {t(
                      "Для полного анализа подтвердите доступ к сайту. Если доступа нет, выберите «Я посетитель» выше.",
                      "Verify access for a full review. Without access, select Visitor above.",
                    )}
                  </p>
                  <div className="row flex-wrap">
                    {(["dns", "file"] as const).map((method) => (
                      <button
                        key={method}
                        className={"btn " + (proof?.method === method ? "primary" : "")}
                        disabled={busy}
                        onClick={() => verify(method)}
                      >
                        {method === "dns" ? "DNS TXT" : t("Файл HTTPS", "HTTPS file")}
                      </button>
                    ))}
                  </div>
                  {proof && (
                    <>
                      <p>
                        {proof.method === "dns"
                          ? t(
                              "Создайте TXT-запись с указанным именем и значением.",
                              "Create a TXT record using this name and value.",
                            )
                          : t(
                              "Разместите текстовый файл по этому адресу без перенаправлений. Вставьте в него только токен.",
                              "Serve a text file at this address without redirects. Include only the token.",
                            )}
                      </p>
                      <code>{proof.location}</code>
                      <code>{proof.token}</code>
                      <div className="row flex-wrap">
                        <button
                          className="btn"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(proof.token)
                              mark(true)
                            } catch {
                              fail("service")
                            }
                          }}
                        >
                          <Copy size={16} />
                          {copied ? t("Скопировано", "Copied") : t("Скопировать токен", "Copy token")}
                        </button>
                        <button
                          className="btn primary"
                          disabled={busy}
                          onClick={() => verify(proof.method, true)}
                        >
                          {t("Подтвердить", "Verify")}
                        </button>
                      </div>
                      <small>
                        {t("Действует до ", "Expires ")}
                        {fmtDate(proof.expires, l)}
                      </small>
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className="row accent">
                    <ShieldCheck />
                    {t("Доступ подтверждён до ", "Access verified until ")}
                    {fmtDate(proof.expires, l)}
                  </p>
                  <p>
                    {t(
                      "Токен можно удалить. Для корректной оценки укажите назначение ресурса.",
                      "You may remove the token. Select the site purpose to guide scoring.",
                    )}
                  </p>
                  <div className="filters">
                    <label>
                      {t("Страница", "Page")}
                      <select
                        value={options.purpose}
                        onChange={(e) =>
                          configure({ ...options, purpose: e.target.value as Options["purpose"] })
                        }
                      >
                        <option value="public">{t("Публичная", "Public")}</option>
                        <option value="private">{t("Чувствительные данные", "Sensitive data")}</option>
                        <option value="api">API</option>
                      </select>
                    </label>
                    <label>
                      {t("Почта", "Mail")}
                      <select
                        value={options.mail}
                        onChange={(e) => configure({ ...options, mail: e.target.value as Options["mail"] })}
                      >
                        <option value="auto">{t("Автоматически", "Automatic")}</option>
                        <option value="yes">{t("Используется", "In use")}</option>
                        <option value="no">{t("Не используется", "Not in use")}</option>
                      </select>
                    </label>
                    <label>
                      {t("Селектор DKIM", "DKIM selector")}
                      <input
                        placeholder={t("Необязательно", "Optional")}
                        value={options.selector ?? ""}
                        maxLength={48}
                        onChange={(e) => configure({ ...options, selector: e.target.value || undefined })}
                      />
                    </label>
                  </div>
                  <button className="btn primary" disabled={busy} onClick={() => run()}>
                    {t("Запустить анализ", "Run scan")}
                    <ArrowRight size={17} />
                  </button>
                </>
              )}
            </section>
          )}
          {busy && <div className="skeleton mt-4" />}
          <ErrorText code={error} />
          <section className="panel texture flow">
            <h3 className="row">
              <FlaskConical />
              {t("Лабораторный стенд", "Research lab")}
            </h3>
            <p>
              {lab
                ? t(
                    "Выберите конфигурацию одного тестового домена. Отчёты сохранятся в истории, их можно сравнить.",
                    "Choose a configuration of the same lab domain. Reports stay in your history for comparison.",
                  )
                : t(
                    "Посмотрите образец анализа контролируемого сайта без подтверждения домена.",
                    "View a controlled example without domain verification.",
                  )}
            </p>
            {lab && (
              <div className="row flex-wrap">
                {(Object.keys(profiles) as Profile[]).map((k) => (
                  <button
                    key={k}
                    className={"btn " + (again === k ? "primary" : "")}
                    disabled={busy || !!review.pending}
                    onClick={() => run(k)}
                  >
                    {profiles[k][l]}
                  </button>
                ))}
              </div>
            )}
            <Link className="accent" href="/report/demo">
              {t("Открыть демоотчёт", "View demo report")} ↗
            </Link>
          </section>
        </>
      )}
    </div>
  )
}
