"use client"
import { useLang } from "@/components/ui/lang"
import { sourceUrl } from "@/config/project"
import Link from "next/link"
export default function About() {
  const { t } = useLang()
  return (
    <div className="wrap page">
      <article className="prose">
        <h1>
          {t("О проекте", "About")} <i>Webguard</i>
        </h1>
        <p>
          {t(
            "«Разработка программного комплекса автоматизированного анализа информационной безопасности веб-ресурсов»",
            "Development of a software suite for automated information security analysis of web resources",
          )}
        </p>
        <p>
          {t(
            "Научная работа подготовлена для участия в XX Всероссийском конкурсе информационных технологий и информационной безопасности «Интеллектуальная Россия».",
            "Research project for the 20th All-Russian information technology and security competition Intellectual Russia.",
          )}
        </p>
        <dl className="panel texture">
          {[
            [t("Автор", "Author"), t("Коростелев Георгий Андреевич", "Georgy Andreevich Korostelev")],
            [t("Направление", "Program"), t("Прикладная информатика", "Applied Informatics")],
            [t("Группа", "Group"), "26-ПИ-01"],
            [
              t("Научный руководитель", "Research supervisor"),
              t(
                "Капустин Сергей Алимович, кандидат технических наук, доцент",
                "Sergey Alimovich Kapustin, Candidate of Technical Sciences, Associate Professor",
              ),
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <h2>{t("Зачем нужен WEBGUARD", "Why WEBGUARD")}</h2>
        <p>
          {t(
            "После обновления сайта настройки прокси, сертификатов и заголовков могут меняться независимо. Цель проекта состоит в том, чтобы владелец мог зафиксировать состояние ресурса, получить понятные рекомендации и измерить эффект исправлений.",
            "After deployment, proxy settings, certificates and headers can change independently. The project helps owners record a baseline, understand recommendations and measure the effect of changes.",
          )}
        </p>
        <h2>{t("Устройство и развитие", "Architecture and future work")}</h2>
        <p>
          {t(
            "Интерфейс построен на Next.js, React и TypeScript. Серверные модули Node.js получают данные и разбирают HTML через Cheerio. Drizzle связывает отчёты с PostgreSQL. Recharts строит диаграммы, React PDF формирует документы.",
            "The interface uses Next.js, React and TypeScript. Node.js modules collect data and parse HTML with Cheerio. Drizzle stores reports in PostgreSQL. Recharts and React PDF produce charts and documents.",
          )}
        </p>
        <p>
          {t(
            "В дальнейшем можно расширить набор контролируемых примеров, проверить согласие оценок с экспертами и сравнить повторяемость из разных точек наблюдения.",
            "Further work could expand controlled examples, measure agreement with expert reviews and compare repeatability across locations.",
          )}
        </p>
        <div className="row flex-wrap">
          <Link href="/methodology">{t("Методология", "Methodology")}</Link>
          <a href={sourceUrl}>{t("Исходный код на GitHub", "Source code on GitHub")}</a>
          <a href="https://notbio.lol/opium">{t("Личная страница", "Personal page")}</a>
        </div>
      </article>
    </div>
  )
}
