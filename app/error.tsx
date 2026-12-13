"use client"
import { useLang } from "@/components/ui/lang"
export default function Failure({ reset }: { reset: () => void }) {
  const { t } = useLang()
  return (
    <div className="wrap page">
      <h1>{t("Страница недоступна", "Page unavailable")}</h1>
      <button className="btn primary" onClick={reset}>
        {t("Попробовать ещё раз", "Try again")}
      </button>
    </div>
  )
}
