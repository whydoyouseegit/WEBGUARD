"use client"
import { useLang } from "@/components/ui/lang"
import Link from "next/link"
export default function Missing() {
  const { t } = useLang()
  return (
    <div className="wrap page">
      <h1>{t("Страница не найдена", "Page not found")}</h1>
      <Link className="btn" href="/">
        {t("На главную", "Back home")}
      </Link>
    </div>
  )
}
