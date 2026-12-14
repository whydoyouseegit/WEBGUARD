"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowUpRight, LoaderCircle } from "lucide-react"
import { publicSites, type PublicSite } from "@/config/public-sites"
import type { Code } from "@/locales/errors"
import { api, codeOf, ErrorText } from "../ui/api"
import { useLang } from "../ui/lang"
import { SuperLowLink } from "./super-low-link"

export function useQuickReview() {
  const router = useRouter()
  const [pending, setPending] = useState<PublicSite>()
  const [error, setError] = useState<Code>()
  async function start(site: PublicSite) {
    if (pending) return
    setPending(site)
    setError(undefined)
    try {
      const { id } = await api<{ id: string }>("scans", { domain: site.domain })
      router.push("/scan?job=" + id)
    } catch (e) {
      setError(codeOf(e))
      setPending(undefined)
    }
  }
  return { start, pending, error }
}

export function QuickReview({
  review,
  disabled,
}: {
  review: ReturnType<typeof useQuickReview>
  disabled?: boolean
}) {
  const { t } = useLang()
  const title = t("Полный анализ в один клик", "One-click site review")
  return (
    <div className="quick-review">
      <div role="group" aria-label={title}>
        <span>{title}</span>
        {publicSites.map((site) => (
          <button
            type="button"
            className="btn"
            key={site.domain}
            title={site.domain}
            aria-label={t("Проверить ", "Review ") + site.name + " · " + site.domain}
            disabled={disabled || !!review.pending}
            onClick={() => review.start(site)}
          >
            {site.name}
            {review.pending === site ? (
              <LoaderCircle aria-hidden size={15} className="animate-spin" />
            ) : (
              <ArrowUpRight aria-hidden size={15} />
            )}
          </button>
        ))}
      </div>
      <SuperLowLink />
      <ErrorText code={review.error} />
    </div>
  )
}
