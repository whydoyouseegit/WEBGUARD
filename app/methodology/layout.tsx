import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("Методология оценки", "Methodology", false)
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
