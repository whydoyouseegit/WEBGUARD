"use client"
import Link from "next/link"
import { useState } from "react"
import { motion } from "motion/react"
import {
  ShieldCheck,
  Globe2,
  Cookie,
  Server,
  MailCheck,
  Code2,
  Gauge,
  FileChartColumn,
  ArrowUpRight,
  Layers3,
  Waypoints,
  MonitorCheck,
  MessageCircleQuestion,
  LockKeyhole,
  ScanLine,
  Download,
  BookOpen,
} from "lucide-react"
import { useLang } from "../ui/lang"
import { Demo } from "./demo"
export function Sections() {
  const { t } = useLang()
  const [active, set] = useState<number | null>(null)
  const features = [
    [
      "SSL/TLS",
      t("Срок действия, имя домена и доверие к сертификату.", "Certificate dates, hostname and trust chain."),
    ],
    [
      "HTTP Security",
      t("Политики браузера и параметры заголовков ответа.", "Browser policies and response headers."),
    ],
    [
      "Cookie Security",
      t("Атрибуты cookies без записи их значений.", "Cookie attributes without retaining values."),
    ],
    [
      "DNS Security",
      t("Записи домена и признаки валидации DNSSEC.", "Domain records and DNSSEC validation."),
    ],
    ["Email Security", t("Почтовые политики SPF, DKIM и DMARC.", "SPF, DKIM and DMARC email policies.")],
    [
      "Content Security",
      t("Загрузка ресурсов и адреса отправки форм.", "Resource loading and form destinations."),
    ],
    ["Security Score", t("Взвешенная оценка с учётом полноты данных.", "Weighted score with data coverage.")],
    [
      "Security Reports",
      t("Динамика изменений и экспорт в PDF, JSON и CSV.", "Compare changes and export PDF, JSON and CSV."),
    ],
  ]
  const faq = [
    [
      t("Что такое WEBGUARD?", "What is WEBGUARD?"),
      t(
        "Посетители могут проверить ссылку на признаки обмана, а владельцы сайтов могут изучить конфигурацию и сравнить результаты после изменений.",
        "Visitors can check links for signs of deception. Site owners can review their configuration before and after changes.",
      ),
    ],
    [
      t("Какие параметры проверяет система?", "Which settings are checked?"),
      t(
        "WEBGUARD изучает сертификат, перенаправления, заголовки, cookies, DNS, почтовые политики и HTML главной страницы.",
        "WEBGUARD reviews the certificate, redirects, headers, cookies, DNS, email policies and homepage HTML.",
      ),
    ],
    [
      t("Безопасно ли сканирование?", "Is scanning safe?"),
      t(
        "Используются чтение публичной страницы и DNS, а также TLS-соединения. Система не заполняет формы и не пытается входить в аккаунты.",
        "Checks read the public page and DNS and establish TLS connections. No forms are submitted or logins attempted.",
      ),
    ],
    [
      t("Почему необходимо подтверждение домена?", "Why verify my domain?"),
      t(
        "WEBGUARD и стенды LOW и HIGH открыты для анализа всем. Для остальных сайтов подтвердите доступ через файл или DNS TXT на сутки. Проверка самой ссылки в браузере доступна без подтверждения.",
        "Anyone can review WEBGUARD and the LOW and HIGH test sites. For other sites, verify access for one day using a file or DNS TXT. Local link checks require no verification.",
      ),
    ],
    [
      t("Как рассчитывается рейтинг?", "How is the score calculated?"),
      t(
        "Проверки имеют разный вес. Частичное выполнение даёт половину баллов, неизвестные результаты уменьшают полноту анализа. Подробности приведены в методологии.",
        "Checks have different weights. Partial results earn half credit and unknown results reduce coverage. See the methodology for details.",
      ),
    ],
    [
      t("Гарантирует ли высокий рейтинг отсутствие уязвимостей?", "Does a high score guarantee security?"),
      t(
        "Нет. Анализ касается доступных извне настроек. Он не оценивает исходный код сервера, бизнес-логику и права пользователей.",
        "No. External settings cannot describe server source code, business logic or user permissions.",
      ),
    ],
    [
      t("Как исправить обнаруженные проблемы?", "How do I fix issues?"),
      t(
        "Откройте рекомендации в отчёте. Изучите первоисточник, проверьте изменение на тестовой копии и повторите анализ после внедрения.",
        "Open the report recommendations, read the source, test the change on staging and repeat the scan after deployment.",
      ),
    ],
    [
      t("Можно ли скачать результаты?", "Can I download results?"),
      t(
        "Да. Посетитель может распечатать результат или скачать JSON. В отчёте владельца доступны PDF, CSV и JSON.",
        "Yes. Visitors can print results or download JSON. Owner reports include PDF, CSV and JSON.",
      ),
    ],
  ]
  return (
    <>
      <section id="features" className="block-section">
        <h2>
          <Layers3 />
          {t("Возможности", "Features of")} <i>Webguard</i>
        </h2>
        <div className="features">
          {features.map(([title, text], i) => {
            const Icon = [ShieldCheck, Globe2, Cookie, Server, MailCheck, Code2, Gauge, FileChartColumn][i]
            return (
              <Link
                key={title}
                className="feature texture"
                href={
                  i === 7
                    ? "/#demo"
                    : i === 6
                      ? "/methodology"
                      : "/knowledge?article=" + ["tls", "csp", "cookies", "dnssec", "email", "https"][i]
                }
              >
                <Icon />
                <ArrowUpRight />
                <h3>{title}</h3>
                <p>{text}</p>
              </Link>
            )
          })}
        </div>
      </section>
      <section className="block-section">
        <h2>
          <Waypoints />
          {t("Как это", "How it")} <i>{t("работает", "works")}</i>
        </h2>
        <div className="steps">
          {[
            t("Введите адрес сайта", "Enter your domain"),
            t("Подтвердите права", "Verify ownership"),
            t("Запустите анализ", "Start the scan"),
            t("Изучите отчёт", "Review results"),
          ].map((s, i) => {
            const Icon = [Globe2, LockKeyhole, ScanLine, BookOpen][i]
            return (
              <motion.div
                key={s}
                initial={{ opacity: 0.45, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
              >
                <Icon />0{i + 1}
                <strong>{s}</strong>
              </motion.div>
            )
          })}
        </div>
      </section>
      <section id="demo" className="block-section">
        <h2>
          <MonitorCheck />
          {t("Демонстрационный", "Demo")} <i>{t("отчёт", "report")}</i>
        </h2>
        <Demo />
      </section>
      <section className="block-section">
        <h2>
          <MessageCircleQuestion />
          {t("Ответы на", "Frequently asked")} <i>{t("ваши вопросы", "questions")}</i>
        </h2>
        <div className="faq">
          {[0, 1].map((column) => (
            <div className="faq-column" key={column}>
              {faq.map(([q, a], i) => {
                if (i % 2 !== column) return null
                const Icon = [
                  ShieldCheck,
                  ScanLine,
                  LockKeyhole,
                  Globe2,
                  Gauge,
                  ShieldCheck,
                  BookOpen,
                  Download,
                ][i]
                return (
                  <div key={q} className="panel texture" style={{ order: i }}>
                    <button onClick={() => set(active === i ? null : i)} aria-expanded={active === i}>
                      <Icon />
                      {q}
                      <span aria-hidden className="spark" />
                    </button>
                    <div className="answer">
                      <div>
                        <p>{a}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
