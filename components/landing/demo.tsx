"use client"
import Link from "next/link"
import data from "@/config/demo.json"
import type { Report } from "@/lib/scoring/model"
import { Overview } from "../dashboard/report"
import { useLang } from "../ui/lang"
export function Demo() {
  const { t } = useLang()
  return (
    <>
      <div className="row spread mb-6">
        <p>
          {t("Демонстрационные данные", "Demo data")} · {data.domain}
        </p>
        <Link className="btn" href="/report/demo">
          {t("Открыть весь отчёт", "Full report")} ↗
        </Link>
      </div>
      <Overview report={data as Report} />
    </>
  )
}
