import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("Конфиденциальность", "Privacy", false)
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
