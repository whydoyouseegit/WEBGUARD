import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("О проекте", "About", false)
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
