import { isIP } from "node:net"
import type { Data } from "./input"
import { check, none, test, invalid } from "./check"
import { bi as b } from "@/locales/lang"
export function spfSyntax(value: string) {
  const [v, ...parts] = value.trim().toLowerCase().split(/\s+/)
  if (v !== "v=spf1" || !parts.length) return false
  for (const part of parts) {
    const term = part.replace(/^[+?~-]/, "")
    if (/^(?:[a-z][\w.-]*=.+|all|(?:mx|a|ptr)(?::[\w.-]+)?|(?:include|exists):[\w.-]+)$/.test(term)) continue
    if (term.includes("%") || /^(a|mx)[/:]/.test(term)) return null
    const ip = term.match(/^ip([46]):([0-9a-f:.]+)(?:\/(\d+))?$/)
    if (!ip || isIP(ip[2]) !== Number(ip[1]) || Number(ip[3] || 0) > (ip[1] === "4" ? 32 : 128)) return false
  }
  return true
}
export function email(d: Data) {
  const mx = d.dns.MX?.values
  const spf = d.dns.TXT?.values.filter((v) => /^v=spf1\b/i.test(v))
  const nullMx = mx?.length === 1 && /^0 \.?$/.test(mx[0])
  const skip =
    d.options.mail === "no" || (d.options.mail === "auto" && (nullMx || (mx?.length === 0 && !spf?.length)))
  return [
    check(
      "mx",
      "mx",
      "MX",
      b("Обмен почтой для этого имени", "Mail exchange for this name"),
      b("MX при использовании почты", "MX when mail is used"),
      b("Доставка писем может быть затруднена.", "Mail delivery may be affected."),
      b("Уточните назначение домена и настройки MX.", "Review the intended use and MX records."),
      () =>
        skip
          ? ["na"]
          : !mx
            ? ["unknown"]
            : [test(!nullMx && !!mx.length, "partial"), nullMx ? "Null MX" : String(mx.length)],
    ),
    check(
      "spf",
      "spf",
      "SPF",
      b("Одна запись и базовый синтаксис механизмов", "Single record and basic mechanism syntax"),
      "v=spf1 … -all",
      b(
        "Неопределённая политика отправки облегчает подмену.",
        "Unclear sender policy can facilitate spoofing.",
      ),
      b(
        "Соберите разрешённых отправителей в одной записи SPF.",
        "List authorized senders in one SPF record.",
      ),
      () => {
        if (skip) return ["na"]
        if (!spf) return ["unknown"]
        if (spf.length !== 1) return ["failed", spf.length ? invalid : none]
        const ok = spfSyntax(spf[0])
        if (!ok) return [ok === null ? "unknown" : "failed", invalid]
        const all = spf[0].match(/\s([?+~-]?all)\s*$/i)?.[1]?.toLowerCase()
        return [
          all === "-all" ? "passed" : all === "all" || all === "+all" ? "failed" : "partial",
          "v=spf1 … " + (all || "?"),
        ]
      },
    ),
    check(
      "dmarc",
      "dmarc",
      "DMARC",
      b("Локальная политика _dmarc", "Local _dmarc policy"),
      "p=reject / quarantine",
      b(
        "Политика наблюдения не запрашивает отклонение писем.",
        "Monitoring alone does not request rejection.",
      ),
      b(
        "Проверьте выравнивание SPF и DKIM и наследование политики перед её усилением.",
        "Check SPF and DKIM alignment and policy inheritance before enforcement.",
      ),
      () => {
        if (skip) return ["na"]
        const list = d.dns.DMARC?.values.filter((s) => /^v=DMARC1\s*;/i.test(s))
        if (!list) return ["unknown"]
        if (!list.length) return ["warning", none]
        const p = list[0].match(/;\s*p=(reject|quarantine|none)\s*(?:;|$)/i)?.[1].toLowerCase()
        return !p || list.length !== 1 ? ["failed", invalid] : [test(p !== "none", "partial"), "p=" + p]
      },
    ),
    check(
      "dkim",
      "dkim",
      "DKIM",
      b("Публичный ключ заданного селектора", "Public key for the supplied selector"),
      "p=…",
      b(
        "Получателю может не хватить ключа для проверки подписи.",
        "Recipients may lack a signature verification key.",
      ),
      b(
        "Уточните активный селектор у почтового оператора.",
        "Confirm the active selector with your provider.",
      ),
      () => {
        if (skip || !d.options.selector) return ["na"]
        const v = d.dns.DKIM?.values
        return !v
          ? ["unknown"]
          : [test(v.some((s) => /(?:^|;)\s*p=[a-z0-9+/=]{20,}/i.test(s))), "TXT × " + v.length]
      },
    ),
  ]
}
