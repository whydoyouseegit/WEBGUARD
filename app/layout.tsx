import type { Metadata } from "next"
import { cookies } from "next/headers"
import "@fontsource-variable/manrope"
import "@fontsource-variable/unbounded"
import "./globals.css"
import { Shell } from "@/components/layout/shell"
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_ORIGIN || "http://127.0.0.1:3000"),
  title: { default: "WEBGUARD • Безопасность вашего сайта", template: "%s | WEBGUARD" },
  description:
    "Анализ TLS, HTTP, cookies, DNS и HTML для владельцев сайтов. Рекомендации и сравнение результатов.",
  openGraph: {
    title: "WEBGUARD",
    description: "Как защищён ваш сайт? Проверка конфигурации и наглядные отчёты.",
    type: "website",
    images: ["/og.png"],
  },
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const lang = (await cookies()).get("wg_lang")?.value === "en" ? "en" : "ru"
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body>
        <Shell initial={lang}>{children}</Shell>
      </body>
    </html>
  )
}
