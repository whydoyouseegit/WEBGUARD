import { check, count, test } from "./check"
import { bi as b, type Text } from "@/locales/lang"
import type { Data } from "./input"
import type { Id } from "@/config/scoring"
import { getPublicSuffix } from "tldts"
function attributes(line: string) {
  const [first, ...rest] = line.split(";")
  const name = first.split("=", 1)[0].trim()
  const a = new Map<string, string>()
  for (const part of rest) {
    const [k, ...v] = part.trim().split("=")
    a.set(k.toLowerCase(), v.join("=").trim())
  }
  return { name, a }
}
type Cookie = ReturnType<typeof attributes>
export function cookies(d: Data) {
  const list = (d.page?.headers["set-cookie"] || []).map(attributes)
  function rule(
    id: Id,
    title: string,
    expect: Text | string,
    risk: Text,
    advice: Text,
    bad: (c: Cookie) => boolean,
    applicable: (c: Cookie) => boolean = () => true,
  ) {
    return check(
      id,
      "cookies",
      title,
      b("Атрибуты Set-Cookie в конечном ответе", "Set-Cookie attributes in final response"),
      expect,
      risk,
      advice,
      () => {
        if (!d.page || d.page.blocked || d.page.code >= 400) return ["unknown"]
        const group = list.filter(applicable)
        if (!group.length) return ["na", b("Подходящих cookies нет", "No applicable cookies")]
        const n = group.filter(bad).length
        return [
          test(n === 0, n === group.length ? "failed" : "partial"),
          count(n, group.length),
          b("Всего cookies " + list.length, list.length + " cookies in total"),
        ]
      },
    )
  }
  return [
    rule(
      "secure",
      "Secure",
      "Secure",
      b("Cookie может передаваться через HTTP.", "The cookie may be sent over HTTP."),
      b("Установите Secure после включения HTTPS.", "Set Secure after enabling HTTPS."),
      ({ a }) => !a.has("secure"),
    ),
    rule(
      "httpOnly",
      "HttpOnly",
      b("HttpOnly для сессии", "HttpOnly for session cookies"),
      b("Скрипты страницы могут читать сессию.", "Page scripts may read session data."),
      b(
        "Защитите серверную сессию. Проверьте, нужен ли доступ из JavaScript.",
        "Protect server sessions. Review JavaScript access requirements.",
      ),
      ({ a }) => !a.has("httponly"),
      ({ name }) =>
        /^(?:__Host-|__Secure-)?(?:session(?:id)?|sid|phpsessid|jsessionid|connect\.sid|asp\.net_sessionid)$/i.test(
          name,
        ),
    ),
    rule(
      "sameSite",
      "SameSite",
      "Lax / Strict / None + Secure",
      b("Неявный режим влияет на межсайтовые запросы.", "Implicit defaults affect cross-site requests."),
      b("Выберите режим с учётом внешних входов.", "Choose a policy compatible with external sign-in."),
      ({ a }) =>
        !(
          /^(strict|lax)$/i.test(a.get("samesite") || "") ||
          (a.get("samesite")?.toLowerCase() === "none" && a.has("secure"))
        ),
    ),
    rule(
      "domain",
      "Domain",
      b("Область соответствует домену", "Matching domain scope"),
      b("Браузер может отклонить cookie.", "A browser may reject the cookie."),
      b("По возможности не задавайте Domain.", "Prefer a host-only cookie."),
      ({ a }) => {
        if (!a.has("domain")) return false
        const v = a.get("domain")!.toLowerCase().replace(/^\./, "")
        return (
          !v || !("." + d.host).endsWith("." + v) || getPublicSuffix(v, { allowPrivateDomains: true }) === v
        )
      },
    ),
    rule(
      "path",
      "Path",
      b("Абсолютный или по умолчанию", "Absolute or default path"),
      b("Область пути может отличаться от ожидаемой.", "Path scope may be unexpected."),
      b("Начните Path с косой черты.", "Start Path with a slash."),
      ({ a }) => a.has("path") && !a.get("path")?.startsWith("/"),
    ),
    rule(
      "lifetime",
      "Max-Age / Expires",
      b("Число секунд или дата", "Seconds or date"),
      b("Браузер может проигнорировать срок.", "The browser may ignore expiry."),
      b("Проверьте число секунд и формат HTTP-даты.", "Check seconds and HTTP date format."),
      ({ a }) =>
        (a.has("max-age") && !/^-?\d+$/.test(a.get("max-age")!)) ||
        (a.has("expires") && !Number.isFinite(Date.parse(a.get("expires")!))),
      ({ a }) => a.has("expires") || a.has("max-age"),
    ),
    rule(
      "prefix",
      "__Host- / __Secure-",
      "Secure · __Host- → Path=/",
      b("Браузер может не принять cookie.", "Browsers may ignore the cookie."),
      b(
        "Для обоих нужен Secure. Для __Host- уберите Domain и задайте Path=/.",
        "Both need Secure. For __Host- remove Domain and set Path=/.",
      ),
      ({ a, name }) =>
        !a.has("secure") || (name.startsWith("__Host-") && (a.has("domain") || a.get("path") !== "/")),
      ({ name }) => /^__(Host|Secure)-/.test(name),
    ),
  ]
}
