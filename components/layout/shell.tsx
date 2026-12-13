"use client"
import Link from "next/link"
import { sourceUrl } from "@/config/project"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, FileText, Link2, LockKeyhole } from "lucide-react"
import { Header, Logo, navIcons } from "./header"
import { motion, MotionConfig } from "motion/react"
import { Language, useLang } from "../ui/lang"
import type { Lang } from "@/locales/lang"

function Frame({ toggle, children }: { toggle: () => void; children: React.ReactNode }) {
  const path = usePathname(),
    { t } = useLang()
  const nav = [
    ["/", t("Главная", "Home")],
    ["/#features", t("Возможности", "Features")],
    ["/methodology", t("Методология", "Methodology")],
    ["/history", t("История проверок", "History")],
    ["/about", t("О проекте", "About")],
  ]
  return (
    <>
      <Header links={nav} toggle={toggle} />
      <motion.main
        key={path}
        initial={{ opacity: 0.96 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.main>
      <footer className="wrap">
        <div>
          <Logo />
          <p>
            {t(
              "Проверка ссылок для посетителей и анализ настроек для владельцев сайтов.",
              "Link checks for visitors and configuration reviews for site owners.",
            )}
          </p>
        </div>
        {[
          [t("Проект", "Project"), nav],
          [
            t("Материалы", "Resources"),
            [
              ["/scan?mode=visitor", t("Проверить ссылку", "Check a link")],
              ["/knowledge", t("База знаний", "Knowledge base")],
              ["/compare", t("Сравнение", "Compare")],
              ["/privacy", t("Конфиденциальность", "Privacy")],
              ["/terms", t("Правила использования", "Terms of use")],
            ],
          ],
          [
            t("Автор", "Author"),
            [
              [sourceUrl, t("Исходный код", "Source code")],
              ["https://notbio.lol/opium", t("Личная страница", "Personal page")],
            ],
          ],
        ].map((item, group) => (
          <div key={String(item[0])} className={group === 2 ? "footer-author" : undefined}>
            <strong>{String(item[0])}</strong>
            {(item[1] as string[][]).map(([url, text], idx) => {
              const Icon =
                group === 0
                  ? navIcons[idx]
                  : group === 1
                    ? [Link2, BookOpen, ChartNoAxesCombined, LockKeyhole, FileText][idx]
                    : ArrowUpRight
              return (
                <Link href={url} key={url}>
                  <Icon size={16} aria-hidden />
                  {text}
                </Link>
              )
            })}
            {group === 2 && <div className="footer-art" aria-hidden="true" />}
          </div>
        ))}
      </footer>
    </>
  )
}
export function Shell({ initial, children }: { initial: Lang; children: React.ReactNode }) {
  const [lang, set] = useState(initial)
  function toggle() {
    const next = lang === "ru" ? "en" : "ru"
    document.cookie = "wg_lang=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax"
    document.documentElement.lang = next
    set(next)
  }
  return (
    <Language.Provider value={lang}>
      <MotionConfig reducedMotion="user">
        <Frame toggle={toggle}>{children}</Frame>
      </MotionConfig>
    </Language.Provider>
  )
}
