"use client"
import Link from "next/link"
import { FlaskConical } from "lucide-react"
import { useLang } from "../ui/lang"

export function SuperLowLink() {
  const { t } = useLang()
  return (
    <Link className="btn super-low-link" href="/report/super-low" prefetch={false}>
      <FlaskConical size={16} aria-hidden />
      SUPER LOW · {t("Симуляция", "Simulation")}
    </Link>
  )
}
