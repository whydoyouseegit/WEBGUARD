import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("База знаний", "Knowledge base", false)
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
