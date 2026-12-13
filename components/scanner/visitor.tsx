"use client"
import { useEffect, useRef, useState } from "react"
import { Link2, ArrowUpRight, LockKeyhole } from "lucide-react"
import { inspect, type InputError, type VisitorReport } from "@/lib/visitor/check"
import { lookup } from "@/lib/visitor/reputation"
import { takeAddress } from "./mode"
import { VisitorResults } from "./visitor-results"
import { useLang } from "../ui/lang"

export function Visitor() {
  const { t } = useLang()
  const [busy, wait] = useState(false),
    [error, fail] = useState<InputError>(),
    [report, show] = useState<VisitorReport>()
  const pending = useRef<AbortController | null>(null)
  const field = useRef<HTMLInputElement>(null)
  const expected = useRef<HTMLInputElement>(null)
  async function check(value: string, match = "") {
    const analysis = inspect(value, match)
    if (typeof analysis === "string") {
      fail(analysis)
      return
    }
    fail(undefined)
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    wait(true)
    if (field.current) field.current.value = ""
    const reputation = await lookup(analysis.host, analysis.base, controller.signal)
    if (!controller.signal.aborted) {
      show({ ...analysis, reputation, checked: new Date().toISOString() })
      wait(false)
    }
  }
  useEffect(() => {
    // Defer reading until after React's development-only mount/unmount cycle.
    let mounted = true
    queueMicrotask(() => {
      if (mounted) {
        const text = takeAddress(true)
        if (text) void check(text)
      }
    })
    return () => {
      mounted = false
      pending.current?.abort()
    }
  }, [])
  if (report)
    return (
      <VisitorResults
        report={report}
        reset={() => {
          show(undefined)
          requestAnimationFrame(() => field.current?.focus())
        }}
      />
    )
  return (
    <div className="visitor">
      <p>
        {t(
          "Вставьте ссылку или домен. WEBGUARD проверит адрес на признаки подмены и сверит домен со списком предупреждений CERT Polska.",
          "Paste a link or domain. WEBGUARD checks for misleading address patterns and compares the domain with the CERT Polska warning list.",
        )}
      </p>
      {busy ? (
        <div role="status" className="panel flow">
          <p>
            {t("Сверяем домен со списком предупреждений…", "Checking the domain against the warning list…")}
          </p>
          <div className="skeleton w-full" />
          <button
            className="btn"
            onClick={() => {
              pending.current?.abort()
              wait(false)
            }}
          >
            {t("Отменить", "Cancel")}
          </button>
        </div>
      ) : (
        <form
          className="visitor-form"
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault()
            void check(field.current!.value, expected.current!.value)
          }}
        >
          <div className="address">
            <Link2 size={22} />
            <input
              type="text"
              inputMode="url"
              required
              autoComplete="off"
              ref={field}
              aria-label={t("Ссылка или домен", "Link or domain")}
              spellCheck={false}
              autoCapitalize="none"
              placeholder="https://example.com"
              dir="ltr"
            />
            <button className="btn primary">
              {t("Проверить ссылку", "Check link")}
              <ArrowUpRight size={20} />
            </button>
          </div>
          <label className="expected">
            <span>
              {t("Ожидаемый домен", "Expected domain")} <small>{t("Необязательно", "Optional")}</small>
            </span>
            <input
              ref={expected}
              placeholder="example.com"
              inputMode="url"
              dir="ltr"
              spellCheck={false}
              autoCapitalize="none"
              aria-label={t("Ожидаемый домен", "Expected domain")}
            />
          </label>
          <p className="expected-hint">
            {t(
              "Если знаете официальный домен сервиса, укажите его для сравнения.",
              "If you know the service’s official domain, enter it for comparison.",
            )}
          </p>
          {error && (
            <div role="alert" className="error">
              {error === "address"
                ? t(
                    "Введите домен или полную HTTP(S)-ссылку длиной до 4096 символов.",
                    "Enter a domain or a full HTTP(S) link up to 4096 characters long.",
                  )
                : t(
                    "В поле сравнения укажите только домен, например example.com.",
                    "Enter just a domain such as example.com in the comparison field.",
                  )}
            </div>
          )}
        </form>
      )}
      <div className="panel texture flow privacy-note">
        <h3 className="row">
          <LockKeyhole size={21} />
          {t("Проверка в браузере", "Checked in your browser")}
        </h3>
        <p>
          {t(
            "Ссылка не отправляется на сервер и не попадает в историю проверок. Браузер загружает общий список и сравнивает адрес локально. Сам сайт не открывается.",
            "The link stays out of server requests and scan history. Your browser downloads a common list and checks the address locally without opening the site.",
          )}
        </p>
      </div>
    </div>
  )
}
