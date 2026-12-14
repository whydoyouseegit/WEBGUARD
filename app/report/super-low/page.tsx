import { Dashboard } from "@/components/dashboard/report"
import { pageMeta } from "@/lib/page-meta"
import { superLowReport } from "@/lib/scanner/super-low"

export function generateMetadata() {
  return pageMeta("SUPER LOW · Учебная симуляция", "SUPER LOW · Simulation", true)
}

export default function SuperLowPage() {
  return (
    <div className="wrap page">
      <Dashboard report={superLowReport()} mode="super-low" />
    </div>
  )
}
