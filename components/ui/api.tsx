"use client"
import { useEffect, useState } from "react"
import { messages, Fault, type Code } from "@/locales/errors"
import { useLang } from "./lang"
export const codeOf = (e: unknown): Code => (e instanceof Fault ? e.code : "network")
export async function api<T>(url: string, body?: object, method = body ? "POST" : "GET"): Promise<T> {
  const res = await fetch("/api/" + url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  })
  const json = await res.json()
  if (!res.ok) throw new Fault(json.error?.code || "service", res.status)
  return json
}
export function ErrorText({ code }: { code?: Code }) {
  const { l } = useLang()
  return code ? (
    <div role="alert" className="error">
      {messages[code]?.[l] || messages.service[l]}
    </div>
  ) : null
}
export function useApi<T>(url: string | null) {
  const [value, set] = useState<T>(),
    [error, fail] = useState<Code>(),
    [seed, reload] = useState(0)
  useEffect(() => {
    let on = true
    set(undefined)
    fail(undefined)
    if (url)
      api<T>(url)
        .then((r) => {
          if (on) set(r)
        })
        .catch((e) => {
          if (on) fail(codeOf(e))
        })
    return () => {
      on = false
    }
  }, [url, seed])
  return { value, error, refresh: () => reload((v) => v + 1) }
}
export function Wait({ error, refresh }: { error?: Code; refresh: () => void }) {
  const { t } = useLang()
  return error ? (
    <>
      <ErrorText code={error} />
      <button className="btn" onClick={refresh}>
        {t("Повторить", "Retry")}
      </button>
    </>
  ) : (
    <div className="skeleton" />
  )
}
