import { check, none, test, invalid, type Outcome } from "./check"
import { header, type Data } from "./input"
import { bi as b, type Text } from "@/locales/lang"
import { policy, type Id } from "@/config/scoring"
import type { sources } from "@/config/sources"
export function headers(d: Data) {
  const h = (name: string) => header(d, name).trim()
  const browser = d.options.purpose !== "api"
  const known = !!d.page && !d.page.blocked && d.page.code >= 200 && d.page.code < 300
  const csp = h("content-security-policy")
  const directive = (name: string) =>
    csp
      .split(";")
      .map((s) => s.trim().split(/\s+/))
      .find((p) => p[0].toLowerCase() === name)
      ?.slice(1) ?? []
  function field(
    id: Id,
    name: string,
    expected: Text | string,
    impact: Text,
    advice: Text,
    run: (v: string) => Outcome,
    source: keyof typeof sources = "headers",
    forBrowser = false,
  ) {
    return check(
      id,
      source,
      name,
      b("Разбор заголовка " + name, "Parsing " + name),
      expected,
      impact,
      advice,
      () => (!known ? ["unknown"] : !browser && forBrowser ? ["na"] : run(h(name))),
    )
  }
  function token(id: Id, name: string, allowed: string[], reason: string, why: string, required = false) {
    return field(
      id,
      name,
      allowed.join(" / "),
      b(reason, why),
      b(
        "Сверьте политику с назначением страницы и выберите поддерживаемое значение.",
        "Review the page purpose and choose a supported policy.",
      ),
      (v) =>
        !v
          ? [required ? "failed" : "na", none]
          : allowed.includes(v.toLowerCase())
            ? ["passed", v]
            : ["partial", invalid],
      "headers",
      !required,
    )
  }
  function disclosure(id: "powered" | "server", name: string) {
    return field(
      id,
      name,
      b("Без версии ПО", "No software versions"),
      b("Лишние сведения раскрывают детали реализации.", "Extra details may expose implementation choices."),
      b("Сократите сведения о ПО в заголовках.", "Minimize software details in headers."),
      (v) =>
        !v
          ? ["passed", none]
          : /\d+\.\d+/.test(v)
            ? ["partial", b("Указана версия", "Version disclosed")]
            : ["na", b("Без версии", "No version")],
    )
  }
  return [
    field(
      "csp",
      "Content-Security-Policy",
      b("Ограниченный script-src или default-src", "Restricted script-src or default-src"),
      b(
        "Без политики браузеру сложнее ограничить посторонние скрипты.",
        "Browsers may have fewer limits on unexpected scripts.",
      ),
      b(
        "Начните с Report-Only, уточните источники и используйте nonce для встроенных скриптов.",
        "Start with Report-Only, review sources and use nonces for inline scripts.",
      ),
      (v) => {
        if (!v) return ["failed", none]
        const list = directive("script-src").length ? directive("script-src") : directive("default-src")
        const names = v
          .split(";")
          .map((x) => x.trim().split(/\s/)[0])
          .filter((x) =>
            /^(?:script-src|default-src|object-src|base-uri|frame-ancestors|style-src|img-src|connect-src)$/i.test(
              x,
            ),
          )
        const ok =
          list.length > 0 &&
          list.every((x) =>
            /^'(?:none|self|strict-dynamic|nonce-[^']+|sha(?:256|384|512)-[^']+)'$|^https:\/\/[\w.-]+(:\d+)?$/.test(
              x,
            ),
          )
        return [
          test(ok, "partial"),
          names.slice(0, 12).join(", ") || invalid,
          b("Источников скриптов " + list.length, list.length + " script sources"),
        ]
      },
      "csp",
      true,
    ),
    field(
      "hsts",
      "Strict-Transport-Security",
      "max-age ≥ " + policy.hstsMin,
      b("Браузер может снова отправить запрос по HTTP.", "The browser may make another HTTP request."),
      b(
        "После проверки HTTPS постепенно увеличьте max-age.",
        "Confirm HTTPS first and gradually increase max-age.",
      ),
      (v) => {
        const n = v.match(/(?:^|;)\s*max-age\s*=\s*(\d{1,12})\s*(?:;|$)/i)?.[1]
        return [
          !n || Number(n) === 0 || v.split(/max-age/i).length !== 2
            ? "failed"
            : test(Number(n) >= policy.hstsMin, "partial"),
          n
            ? "max-age=" + n + (/;\s*includesubdomains/i.test(v) ? "; includeSubDomains" : "")
            : v
              ? invalid
              : none,
        ]
      },
      "hsts",
    ),
    field(
      "frame",
      "X-Frame-Options",
      "DENY / SAMEORIGIN / CSP frame-ancestors",
      b("Интерфейс может открываться внутри чужой страницы.", "Other pages may embed the interface."),
      b(
        "Ограничьте frame-ancestors с учётом интеграций.",
        "Restrict frame-ancestors to required integrations.",
      ),
      (v) => {
        const a = directive("frame-ancestors")
        if (a.length)
          return [
            test(
              a.every((x) => /^'(none|self)'$|^https:\/\/[\w.-]+(:\d+)?$/i.test(x)),
              "partial",
            ),
            "CSP frame-ancestors",
          ]
        return /^(SAMEORIGIN|DENY)$/i.test(v) ? ["passed", v] : ["failed", v ? invalid : none]
      },
      "frame",
      true,
    ),
    token(
      "mime",
      "X-Content-Type-Options",
      ["nosniff"],
      "Возможна неверная интерпретация типа данных.",
      "Content types may be misinterpreted.",
      true,
    ),
    token(
      "referrer",
      "Referrer-Policy",
      ["no-referrer", "same-origin", "strict-origin", "strict-origin-when-cross-origin"],
      "Путь к странице может передаваться другим сайтам.",
      "Other sites may receive the page path.",
    ),
    field(
      "permissions",
      "Permissions-Policy",
      b("Явные списки для API", "Explicit API allowlists"),
      b("Доступ к API устройства может быть шире необходимого.", "Device APIs may be available too broadly."),
      b(
        "Ограничьте ненужные возможности, например camera=().",
        "Restrict unused features such as camera=().",
      ),
      (v) =>
        !v
          ? ["na", none]
          : [
              test(
                v.split(",").every((x) => /^\s*[a-z-]+\s*=\s*\([^()*]*\)\s*$/i.test(x)),
                "partial",
              ),
              b("Директив " + v.split(",").length, v.split(",").length + " directives"),
            ],
      "headers",
      true,
    ),
    token(
      "coop",
      "Cross-Origin-Opener-Policy",
      ["same-origin", "same-origin-allow-popups", "noopener-allow-popups"],
      "Взаимодействие окон может быть шире ожидаемого.",
      "Window interactions may be broader than expected.",
    ),
    token(
      "corp",
      "Cross-Origin-Resource-Policy",
      ["same-origin", "same-site", "cross-origin"],
      "Ресурс может быть доступен другим источникам.",
      "Resources may be shared across origins.",
    ),
    token(
      "coep",
      "Cross-Origin-Embedder-Policy",
      ["require-corp", "credentialless"],
      "Изоляция внешних ресурсов может отсутствовать.",
      "External resources may lack isolation.",
    ),
    field(
      "cors",
      "Access-Control-Allow-Origin",
      b("Явный источник для приватных данных", "Explicit origin for private data"),
      b("Неверные правила влияют на доступ из браузера.", "Invalid rules affect browser access."),
      b(
        "Проверьте доверенные источники. Публичные ресурсы могут допускать *.",
        "Check trusted origins. Public resources can allow *.",
      ),
      (v) => {
        if (!v) return ["na", none]
        const ok =
          v === "*"
            ? h("access-control-allow-credentials") !== "true" && d.options.purpose !== "private"
            : /^https:\/\/[\w.-]+(:\d+)?$/.test(v)
        return [
          test(ok, "partial"),
          v === "*" ? "*" : ok ? b("Один HTTPS-источник", "Single HTTPS origin") : invalid,
        ]
      },
    ),
    field(
      "cache",
      "Cache-Control",
      b("no-store для чувствительных данных", "no-store for sensitive data"),
      b("Промежуточный кеш может сохранить личный ответ.", "Caches may retain personal data."),
      b("Для чувствительных страниц задайте no-store.", "Use no-store for sensitive pages."),
      (raw) => {
        const v = raw
          .split(",")
          .map((x) => x.trim().toLowerCase())
          .filter((x) => /^(?:no-store|private|public|no-cache|max-age=\d{1,10})$/.test(x))
        return [
          d.options.purpose !== "private"
            ? "na"
            : v.includes("no-store")
              ? "passed"
              : v.includes("private")
                ? "partial"
                : "failed",
          v.join(", ") || none,
        ]
      },
    ),
    disclosure("server", "Server"),
    disclosure("powered", "X-Powered-By"),
  ]
}
