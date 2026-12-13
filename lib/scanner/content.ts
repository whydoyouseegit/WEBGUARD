import { load } from "cheerio"
import { check, count, test, type Outcome } from "./check"
import { bi as b } from "@/locales/lang"
import { html, type Data } from "./input"
export function content(d: Data) {
  const ready = !!d.page && d.page.code === 200 && d.page.body !== null
  const $ = ready && html(d) ? load(d.page!.body!) : null
  const base = d.page?.url || "https://" + d.host
  const resolve = (v: string, root = base) => {
    try {
      return new URL(v, root)
    } catch {
      return null
    }
  }
  const root = resolve($?.("base[href]").first().attr("href") || base)?.href
  const links = (selector: string, attr: string) =>
    $
      ? $(selector)
          .toArray()
          .map((e) => resolve($(e).attr(attr) || "", root))
          .filter((v): v is URL => !!v)
      : []
  const resources = [
    ...links("img[src],iframe[src],script[src],video[src],audio[src],source[src]", "src"),
    ...links('link[rel="stylesheet"]', "href"),
  ]
  const forms = [...links("form", "action"), ...links("[formaction]", "formaction")]
  const external = $
    ? $("script[src]")
        .toArray()
        .filter((e) => {
          const u = resolve($(e).attr("src") || "", root)
          return u?.protocol === "https:" && u.origin !== new URL(base).origin
        })
    : []
  const apply = (fn: () => Outcome): Outcome =>
    !ready ? ["unknown"] : !$ || d.options.purpose === "api" ? ["na"] : fn()
  return [
    check(
      "mixed",
      "mixed",
      b("Смешанное содержимое", "Mixed content"),
      b("HTTP-адреса ресурсов в HTML", "HTTP resource URLs in HTML"),
      "HTTPS",
      b(
        "Браузер может блокировать загрузку или обновлять адрес.",
        "Browsers may block or upgrade resources.",
      ),
      b("Используйте HTTPS для зависимостей.", "Use HTTPS for dependencies."),
      () =>
        apply(() => {
          const n = resources.filter((u) => u.protocol === "http:").length
          return [test(n === 0), count(n, resources.length)]
        }),
    ),
    check(
      "forms",
      "forms",
      b("Адреса отправки форм", "Form destinations"),
      "action / formaction",
      "HTTPS",
      b("Данные могут передаваться по открытому соединению.", "Data may be transmitted in plaintext."),
      b("Используйте только защищённые адреса форм.", "Use secure form actions."),
      () =>
        apply(() => {
          const n = forms.filter((u) => u.protocol === "http:").length
          return [forms.length ? test(!n) : "na", count(n, forms.length)]
        }),
    ),
    check(
      "scripts",
      "sri",
      b("Внешние скрипты", "External scripts"),
      "script[src]",
      b("Инвентаризация", "Inventory"),
      b("Чужой код получает доступ к контексту страницы.", "Third-party code can access the page context."),
      b("Проверьте владельцев зависимостей.", "Review dependency owners."),
      () => apply(() => ["na", String(external.length)]),
    ),
    check(
      "integrity",
      "sri",
      "Subresource Integrity",
      b("Формат integrity для внешних версионных файлов", "Integrity syntax on versioned external assets"),
      "sha256 / sha384 / sha512",
      b("Изменение файла может остаться незамеченным.", "Asset changes may go unnoticed."),
      b(
        "Для статичных файлов проверьте хеш и поддержку CORS.",
        "Verify the hash and CORS support for static files.",
      ),
      () =>
        apply(() => {
          const group = external.filter((e) => /[@/.-]v?\d+\.\d+/i.test($!(e).attr("src") || ""))
          const n = group.filter(
            (e) =>
              !/^sha(?:256|384|512)-[a-z0-9+/]{43,86}={0,2}(?:\s|$)/i.test($!(e).attr("integrity") || ""),
          ).length
          return [group.length ? test(!n, "partial") : "na", count(n, group.length)]
        }),
    ),
    check(
      "password",
      "forms",
      b("Поля пароля", "Password inputs"),
      'input[type="password"]',
      b("Только учёт количества", "Inventory only"),
      b("Форма может обрабатывать личные данные.", "Forms can handle personal data."),
      b("Проверяйте обработку формы отдельно.", "Review form handling separately."),
      () => apply(() => ["na", String($!('input[type="password"]').length)]),
    ),
    check(
      "metadata",
      "headers",
      b("Метаданные", "Metadata"),
      "meta[name]",
      b("Без служебных данных", "No internal metadata"),
      b(
        "Метаданные могут раскрывать версию или служебные поля.",
        "Metadata can reveal versions or internal fields.",
      ),
      b("Проверьте необходимость меток сборки и генератора.", "Review generator and build tags."),
      () =>
        apply(() => {
          const n = $!("meta[name]")
            .toArray()
            .filter(
              (e) =>
                /^(?:api[-_]key|secret|debug|build-id|internal)$/i.test($!(e).attr("name") || "") ||
                ($!(e).attr("name") === "generator" && /\d+\.\d+/.test($!(e).attr("content") || "")),
            ).length
          return [test(!n, "partial"), b("Подозрительных меток " + n, n + " tags for review")]
        }),
    ),
  ]
}
