import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("Сравнение отчётов", "Compare reports", true)
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
