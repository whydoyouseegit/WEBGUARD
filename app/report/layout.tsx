import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("Отчёт", "Report", true)
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
