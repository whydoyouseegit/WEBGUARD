"use client"
import { use } from "react"
import type { Report } from "@/lib/scoring/model"
import { Dashboard } from "@/components/dashboard/report"
import { useApi, Wait } from "@/components/ui/api"
import data from "@/config/demo.json"
export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params),
    demo = id === "demo"
  const { value, ...loading } = useApi<Report>(demo ? null : "scans/" + encodeURIComponent(id) + "/results")
  const report = demo ? (data as Report) : value
  return (
    <div className="wrap page">
      {report ? <Dashboard report={report} mode={demo ? "demo" : "live"} /> : <Wait {...loading} />}
    </div>
  )
}
