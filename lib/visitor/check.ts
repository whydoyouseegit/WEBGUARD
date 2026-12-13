import { parse } from "tldts"
import { toUnicode } from "punycode/"
import { bi as b, type Text } from "@/locales/lang"
import type { Reputation } from "./reputation"
export type VisitorLevel = "stop" | "review" | "neutral" | "unknown" | "clear"
export type Signal = { title: Text; detail: Text; level: VisitorLevel }
export type Inspection = { host: string; base: string | null; signals: Signal[] }
export type VisitorReport = Inspection & { reputation: Reputation; checked: string }
export type InputError = "address" | "expected"
const maxLength = 4096
const misleading = /[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\\]/u
const supported = /^https?:\/\//i
function parseAddress(source: string) {
  const input = source.trim()
  if (!input || input.length > maxLength || /[\u0000-\u001f\u007f]/.test(input)) return
  const explicit = supported.test(input)
  if (!explicit && (/^[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i.test(input) || input.startsWith("/"))) return
  const url = new URL(explicit ? input : "https://" + input)
  const host = url.hostname.replace(/\.$/, "")
  if (!host || host.length > 253) return
  const info = parse(host, { allowPrivateDomains: true, detectIp: true, extractHostname: false })
  const ip = info.isIp || host.startsWith("[")
  if (
    !ip &&
    (!info.domain ||
      !(info.isIcann || info.isPrivate) ||
      host.split(".").some((part) => !/^([a-z0-9]|[a-z0-9][a-z0-9-]{0,61}[a-z0-9])$/.test(part)))
  )
    return
  return { url, host, base: ip ? null : info.domain, explicit }
}
function mixed(label: string) {
  const scripts = [/\p{Script=Latin}/u, /\p{Script=Cyrillic}/u, /\p{Script=Greek}/u]
  return scripts.filter((re) => re.test(label)).length > 1
}
function outside(url: URL, host: string) {
  for (const [key, value] of url.searchParams) {
    if (
      !/^(?:next|redirect(?:_uri|_url)?|continue|return(?:_to|url|_url)?|url|dest(?:ination)?|target|goto|link)$/i.test(
        key,
      )
    )
      continue
    if (!/^(?:https?:)?\/\//i.test(value.trim())) continue
    try {
      if (new URL(value, url).hostname.replace(/\.$/, "") !== host) return true
    } catch {
      continue
    }
  }
  return false
}
// Only canonical hostnames and fixed explanations may leave the parser.
export function inspect(source: string, expected = ""): Inspection | InputError {
  let result
  try {
    result = parseAddress(source)
  } catch {
    return "address"
  }
  if (!result) return "address"
  const { host, base, url, explicit } = result
  const signals: Signal[] = []
  const add = (level: VisitorLevel, title: Text, detail: Text) => signals.push({ level, title, detail })
  if (expected.trim()) {
    let target
    try {
      target = parseAddress(expected)
    } catch {
      return "expected"
    }
    if (
      !target?.base ||
      target.url.username ||
      target.url.password ||
      target.url.pathname !== "/" ||
      target.url.search ||
      target.url.hash ||
      target.url.port ||
      expected.includes("@")
    )
      return "expected"
    const ok = host === target.host || host.endsWith("." + target.host)
    add(
      ok ? "clear" : "stop",
      b("Ожидаемый домен", "Expected domain"),
      ok
        ? b(
            "Имя совпадает с указанным доменом или его поддоменом.",
            "The host matches the expected domain or a subdomain.",
          )
        : b(
            "Ссылка ведёт на другой домен. Откройте нужный сайт через свою закладку.",
            "The link points elsewhere. Open the intended site from a trusted bookmark.",
          ),
    )
  }
  const credentials =
    !!(url.username || url.password) || source.replace(supported, "").split(/[/?#]/)[0].includes("@")
  add(
    credentials ? "stop" : "clear",
    b("Данные перед знаком @", "User information before @"),
    credentials
      ? b(
          "Перед @ указаны данные пользователя. Реальное имя сайта находится после @. Не вводите пароль.",
          "User information precedes @. The actual host follows it. Do not enter a password.",
        )
      : b("В адресной части нет данных пользователя.", "There is no user information in the authority."),
  )
  if (!base)
    add(
      "review",
      b("IP вместо домена", "IP address"),
      b(
        "Указан IP-адрес. Сверить привычное имя сайта и проверить его по списку доменов нельзя.",
        "A numeric IP address cannot be verified against a familiar domain or the domain list.",
      ),
    )
  else {
    const prefix = host.slice(0, -base.length).replace(/\.$/, "")
    const deceptive = prefix.includes(".") && !!parse(prefix, { allowPrivateDomains: true }).isIcann
    add(
      deceptive ? "review" : "neutral",
      b("Основной домен", "Base domain"),
      deceptive
        ? b(
            "В поддомене встречается ещё одно доменное имя. Проверьте окончание адреса.",
            "Another domain name appears in the subdomain. Check the end of the address.",
          )
        : b(
            "Сравните выделенную часть адреса с официальным доменом нужного сервиса.",
            "Compare the highlighted part with the service’s official domain.",
          ),
    )
  }
  const unicode = toUnicode(host)
  const mixedLabel = unicode.split(".").some(mixed)
  const obscured = misleading.test(source) || source.replace(supported, "").split(/[/?#]/)[0].includes("%")
  add(
    mixedLabel || obscured ? "review" : unicode !== host ? "neutral" : "clear",
    b("Написание адреса", "Address spelling"),
    mixedLabel
      ? b(
          "В одной части имени смешаны разные алфавиты. Похожие буквы могут скрывать подмену.",
          "A single label mixes scripts. Lookalike letters may disguise another site.",
        )
      : obscured
        ? b(
            "В адресе есть кодирование или символы, которые меняют его отображение. Сверьте имя выше.",
            "Encoding or special characters can obscure the destination. Check the host above.",
          )
        : unicode !== host
          ? b(
              "Международное имя показано в Punycode. Такая запись сама по себе допустима.",
              "An international name is shown in Punycode. This is a valid notation.",
            )
          : b(
              "Смешения латиницы, кириллицы и греческих букв в одной части имени не найдено.",
              "No single label mixes Latin, Cyrillic and Greek scripts.",
            ),
  )
  const http = url.protocol === "http:"
  add(
    !explicit ? "neutral" : http ? "review" : "clear",
    b("Протокол ссылки", "Link protocol"),
    !explicit
      ? b(
          "Вы ввели адрес без протокола. Поддержка HTTPS неизвестна.",
          "No protocol was entered. HTTPS availability is unknown.",
        )
      : http
        ? b(
            "Указан HTTP. Не отправляйте через такой адрес пароли или платёжные данные.",
            "The link uses HTTP. Avoid sending passwords or payment details through this address.",
          )
        : b(
            "Ссылка начинается с HTTPS. Действительность сертификата здесь не проверяется.",
            "The link specifies HTTPS. This check does not validate its certificate.",
          ),
  )
  if (url.port)
    add(
      "review",
      b("Порт", "Port"),
      b(
        "Указан нестандартный порт. Уточните адрес у отправителя.",
        "The address uses a non-default port. Confirm it with the sender.",
      ),
    )
  const cross = outside(url, host)
  add(
    cross ? "review" : "neutral",
    b("Вложенный адрес", "Nested destination"),
    cross
      ? b(
          "Параметр ссылки содержит адрес другого сайта. Фактический переход не выполнялся.",
          "A link parameter contains a different host. No redirect was followed.",
        )
      : b(
          "В известных параметрах перехода сторонних адресов нет. Действия сервера неизвестны.",
          "No cross-host URL found in recognized redirect parameters. Server behavior is unknown.",
        ),
  )
  const sensitive = Array.from(url.searchParams.keys()).some((k) =>
    /^(?:access_token|token|key|api_key|password|pass|session|sessionid|secret|signature|code|auth|otp|jwt)$/i.test(
      k,
    ),
  )
  if (sensitive)
    add(
      "review",
      b("Приватные параметры", "Private parameters"),
      b(
        "Возможно, ссылка содержит личный код или ключ доступа. Не пересылайте её.",
        "The link may contain a private code or access key. Do not share it.",
      ),
    )
  return { host, base, signals }
}
export function conclusion(report: VisitorReport): VisitorLevel {
  if (report.reputation.state === "match" || report.signals.some((r) => r.level === "stop")) return "stop"
  if (report.signals.some((r) => r.level === "review")) return "review"
  return report.reputation.state === "absent" ? "clear" : "unknown"
}
