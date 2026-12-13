"use client"
import { Link2, ShieldCheck } from "lucide-react"
import { useLang } from "../ui/lang"

// One-shot in-memory handoff across App Router navigation. Never put pasted links into a route or storage.
let pending: { value: string; visitor: boolean } | undefined
export function passAddress(value: string, visitor: boolean) {
  const item = { value, visitor }
  pending = item
  window.setTimeout(() => {
    if (pending === item) pending = undefined
  }, 30000)
}
export function takeAddress(visitor: boolean) {
  if (!pending || pending.visitor !== visitor) return ""
  const value = pending.value
  pending = undefined
  return value
}
export function Mode({
  visitor,
  change,
  disabled = false,
}: {
  visitor: boolean
  change: (visitor: boolean) => void
  disabled?: boolean
}) {
  const { t } = useLang()
  return (
    <div className="scan-mode" role="group" aria-label={t("Режим проверки", "Check mode")}>
      <button type="button" disabled={disabled} aria-pressed={!visitor} onClick={() => change(false)}>
        <ShieldCheck size={17} />
        {t("Я владелец", "Site owner")}
      </button>
      <button type="button" disabled={disabled} aria-pressed={visitor} onClick={() => change(true)}>
        <Link2 size={17} />
        {t("Я посетитель", "Visitor")}
      </button>
    </div>
  )
}
