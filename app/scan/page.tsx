import { Setup } from "@/components/scanner/setup"
import { ProgressView } from "@/components/scanner/progress"
import { pageMeta } from "@/lib/page-meta"
export function generateMetadata() {
  return pageMeta("Анализ сайта", "Site review", true)
}
export default async function Scan({
  searchParams,
}: {
  searchParams: Promise<{ job?: string; repeat?: string }>
}) {
  const { job, repeat } = await searchParams
  return <div className="wrap page">{job ? <ProgressView id={job} /> : <Setup repeat={repeat} />}</div>
}
