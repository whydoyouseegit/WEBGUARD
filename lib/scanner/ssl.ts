import { policy } from "@/config/scoring"
import { bi as b } from "@/locales/lang"
import { check as c, test } from "./check"
import type { Data } from "./input"
export function ssl(d: Data) {
  const p = d.page,
    cert = p?.cert,
    err = d.error || ""
  const invalid = /CERT_HAS_EXPIRED|CERT_NOT_YET_VALID/.test(err)
  const mismatch = err === "ERR_TLS_CERT_ALTNAME_INVALID"
  const untrusted = /SELF_SIGNED|UNABLE_TO_(?:GET_ISSUER|VERIFY)|CERT_UNTRUSTED|CERT_REVOKED/.test(err)
  const days = cert ? Math.floor((Date.parse(cert.to) - Date.now()) / 86400000) : null
  return [
    c(
      "https",
      "https",
      b("Доступность HTTPS", "HTTPS availability"),
      b("Ответ по защищённому соединению", "Secure server response"),
      "HTTPS",
      b("Открытый канал допускает чтение трафика.", "Plaintext may expose traffic."),
      b("Проверьте доступность HTTPS извне.", "Check public HTTPS availability."),
      () =>
        p ? ["passed", "HTTPS " + p.code] : [err === "ECONNREFUSED" ? "failed" : "unknown", err || undefined],
    ),
    c(
      "valid",
      "cert",
      b("Срок действия", "Validity period"),
      b("Период действия сертификата", "Certificate dates"),
      b("Текущая дата в пределах срока", "Current time within range"),
      b("Браузер может отклонить соединение.", "Browsers may reject the connection."),
      b("Обновите сертификат и проверьте часы.", "Renew the certificate and check the clock."),
      () =>
        cert ? ["passed", cert.from + " / " + cert.to] : [invalid ? "failed" : "unknown", err || undefined],
    ),
    c(
      "trust",
      "cert",
      b("Цепочка доверия", "Chain of trust"),
      b("Валидация цепочки в Node.js", "Node.js chain validation"),
      b("Доверенная цепочка", "Trusted chain"),
      b("Возможен отказ клиента от соединения.", "Clients may refuse to connect."),
      b("Проверьте промежуточные сертификаты.", "Check intermediate certificates."),
      () => (cert ? ["passed", cert.issuer] : [untrusted ? "failed" : "unknown", err || undefined]),
    ),
    c(
      "hostname",
      "identity",
      b("Имя в сертификате", "Certificate name"),
      b("Сверка с именем узла", "Hostname validation"),
      d.host,
      b("Подлинность сервера не подтверждена.", "Server identity may be unverified."),
      b("Выпустите сертификат для нужного домена.", "Issue a certificate for this domain."),
      () => (cert ? ["passed", d.host] : [mismatch ? "failed" : "unknown", err || undefined]),
    ),
    c(
      "expiry",
      "cert",
      b("Оставшиеся дни", "Days remaining"),
      b("Запас до продления", "Time to renew"),
      "≥ " + policy.expiryWarningDays,
      b("Есть риск пропустить продление.", "Renewal could be missed."),
      b("Проверьте автопродление и оповещения.", "Check automatic renewal and alerts."),
      () => (days === null ? ["unknown"] : [test(days >= policy.expiryWarningDays, "partial"), String(days)]),
    ),
    c(
      "versions",
      "tls",
      b("Версии TLS", "TLS versions"),
      b("Согласование с клиентом Node.js", "Negotiation with Node.js"),
      "TLS 1.3",
      b("Возможны ограничения совместимости.", "There may be compatibility limits."),
      b("Проверьте поддержку TLS 1.3 клиентами.", "Check TLS 1.3 support on clients."),
      () => {
        const v = d.versions ?? [null, null]
        return [
          v[1] ? "passed" : v[1] === false && v[0] ? "partial" : "unknown",
          v.map((q, i) => "TLS 1." + (i + 2) + " " + (q == null ? "?" : q ? "+" : "−")).join(" / "),
          cert?.cipher,
        ]
      },
    ),
    c(
      "upgrade",
      "http",
      b("Переход с HTTP", "HTTP upgrade"),
      b("Первый ответ по HTTP", "Initial HTTP response"),
      "HTTP → HTTPS",
      b("Первое соединение может остаться открытым.", "The initial request may remain insecure."),
      b("Настройте переход на HTTPS того же домена.", "Redirect to HTTPS on the same host."),
      () => [test(d.upgrade)],
    ),
    c(
      "redirect",
      "http",
      b("Цепочка HTTPS", "HTTPS redirects"),
      b("Конечный ответ и переходы", "Final response and redirects"),
      b("До четырёх переходов на том же домене", "Up to four same-host redirects"),
      b("Петля может помешать загрузке.", "Loops may prevent page loading."),
      b("Проверьте Location и канонический адрес.", "Review Location and the canonical address."),
      () =>
        !p
          ? ["unknown"]
          : [
              p.blocked || p.code < 200 || p.code >= 300 ? "unknown" : "passed",
              p.chain.join(" → "),
              p.blocked ? b("Переход остановлен политикой", "Redirect stopped by policy") : undefined,
            ],
    ),
  ]
}
