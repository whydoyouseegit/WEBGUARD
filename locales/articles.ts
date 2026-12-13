import { bi as b } from "./lang"
import { sources } from "@/config/sources"
export const groups = {
  basics: b("Основы", "Basics"),
  transport: b("Соединение", "Transport"),
  browser: b("Браузер", "Browser"),
  mail: b("DNS и почта", "DNS and mail"),
  research: b("Исследование", "Research"),
}
function article(
  id: string,
  group: keyof typeof groups,
  source: keyof typeof sources,
  ru: string[],
  en: string[],
) {
  return {
    id,
    group,
    url: sources[source],
    title: b(ru[0], en[0]),
    body: ru.slice(1).map((text, i) => b(text, en[i + 1])),
  }
}
export const articles = [
  article(
    "security",
    "basics",
    "site",
    [
      "Что такое информационная безопасность сайта",
      "Владелец сайта защищает данные от посторонних, сохраняет их целостность и поддерживает доступность сервиса. Для формы обратной связи важны и конфиденциальность сообщения, и возможность отправить его нужному адресату.",
      "Начните с перечня данных. Запишите, где они хранятся, кто может менять их и что произойдёт при ошибке. Проверка конфигурации показывает только часть этой картины.",
      "Сопоставьте замечания отчёта с реальными последствиями. Отдельно проверяйте права пользователей, резервные копии и восстановление.",
    ],
    [
      "What website security means",
      "Site owners protect confidentiality, integrity and availability. A contact form must keep messages private and deliver them intact to the intended recipient.",
      "List the information you process, where it is stored, who can change it and what an error would mean. Configuration checks cover only part of this picture.",
      "Prioritize findings by real impact. Review user permissions, backups and recovery separately.",
    ],
  ),
  article(
    "https",
    "transport",
    "https",
    [
      "Как работает HTTPS",
      "HTTPS передаёт HTTP внутри защищённого соединения TLS. Браузер проверяет имя и цепочку сертификата, а согласованные ключи помогают защищать обмен от чтения и изменений в пути.",
      "Страница HTTPS может ссылаться на старый адрес HTTP. Браузер может обновить адрес или заблокировать загрузку. WEBGUARD читает видимые ссылки в HTML без запуска скриптов.",
      "Сначала убедитесь, что сертификат действителен. Затем замените ссылки на зависимости и адреса форм, проверьте переход с HTTP.",
    ],
    [
      "How HTTPS works",
      "HTTPS carries HTTP over TLS. Browsers check the certificate name and chain, and negotiated keys protect messages from observation and modification in transit.",
      "An HTTPS page may reference HTTP assets. The browser may upgrade the URL or block loading. WEBGUARD reads visible HTML references without executing scripts.",
      "Check certificate validity first. Update asset and form URLs and review the HTTP redirect.",
    ],
  ),
  article(
    "tls",
    "transport",
    "tls",
    [
      "Что такое SSL/TLS",
      "TLS устанавливает защищённый канал. Название SSL часто встречается в интерфейсах как историческое обозначение. Для HTTPS важны и протокол, и подтверждение имени сервера.",
      "Один удачный сеанс показывает выбранную версию. WEBGUARD отдельно пробует TLS 1.2 и 1.3. Неопределённый ответ не доказывает отсутствие поддержки.",
      "Сверьте издателя, имя и дату окончания. Проверьте автоматическое продление и оповещения о сбоях.",
    ],
    [
      "What SSL/TLS means",
      "TLS establishes a secure channel. SSL survives as a historical label. HTTPS relies on protocol negotiation and server identity checks.",
      "A successful connection shows the negotiated version. WEBGUARD also attempts TLS 1.2 and 1.3 separately. Inconclusive results cannot prove lack of support.",
      "Review issuer, identity and expiry. Check automatic renewal and failure alerts.",
    ],
  ),
  article(
    "csp",
    "browser",
    "csp",
    [
      "Что такое CSP",
      "Content-Security-Policy сообщает браузеру, какие источники ресурсов разрешены. Для скриптов важна директива script-src, а при её отсутствии может применяться default-src.",
      "Сначала инвентаризируйте зависимости. Режим Content-Security-Policy-Report-Only помогает увидеть возможные нарушения без блокировки ресурсов.",
      "Ограничьте список источников, проверьте внешние интеграции и включите обязательную политику. WEBGUARD оценивает только часть синтаксиса.",
    ],
    [
      "What CSP does",
      "Content-Security-Policy tells browsers which sources may supply resources. Scripts use script-src and may fall back to default-src.",
      "Inventory dependencies first. Content-Security-Policy-Report-Only helps identify policy violations without blocking assets.",
      "Narrow the source list, test integrations and enable enforcement. WEBGUARD reviews a subset of the syntax.",
    ],
  ),
  article(
    "hsts",
    "transport",
    "hsts",
    [
      "Что такое HSTS",
      "Браузер запоминает Strict-Transport-Security из корректного HTTPS-ответа. В течение max-age он обращается к этому имени по HTTPS даже при вводе HTTP.",
      "Число в max-age задаёт секунды. includeSubDomains распространяет правило на дочерние имена. Ошибочная настройка может нарушить доступ к ним.",
      "Начните с малого срока. Перед увеличением проверьте сертификаты и готовность всех затронутых имён.",
    ],
    [
      "What HSTS does",
      "A browser remembers Strict-Transport-Security from a valid HTTPS response. During max-age it uses HTTPS for this name even when HTTP was requested.",
      "max-age uses seconds. includeSubDomains extends the policy to child names and may disrupt access if configured prematurely.",
      "Start with a short duration. Check certificates and all affected names before extending it.",
    ],
  ),
  article(
    "xss",
    "browser",
    "xss",
    [
      "Что такое XSS",
      "При межсайтовом выполнении сценариев браузер воспринимает недоверенные данные как исполняемое содержимое. Важен контекст вывода данных.",
      "Отображайте обычный текст через безопасные средства фреймворка. Для допустимого форматированного HTML применяйте проверенный санитайзер с ограниченным списком элементов.",
      "CSP даёт дополнительный уровень защиты. Её отсутствие само по себе не подтверждает XSS. WEBGUARD не выполняет активное тестирование.",
    ],
    [
      "What XSS means",
      "Cross-site scripting occurs when a browser treats untrusted data as executable content. Output context matters.",
      "Render plain text through safe framework features. For allowed rich HTML use a maintained sanitizer and an explicit allowlist.",
      "CSP adds protection. Its absence alone cannot establish XSS. WEBGUARD does not perform active testing.",
    ],
  ),
  article(
    "frame",
    "browser",
    "frame",
    [
      "Что такое Clickjacking",
      "Встроенная страница может оказаться частью чужого интерфейса. Пользователь рискует выполнить действие, которое не намеревался совершать.",
      "Директива CSP frame-ancestors ограничивает родительские страницы. X-Frame-Options поддерживает более простые ограничения.",
      "Определите, требуется ли встраивание в партнёрский сайт. Проверьте нужные сценарии до изменения заголовков.",
    ],
    [
      "What clickjacking means",
      "An embedded page may appear inside another interface. Users might take actions they did not intend.",
      "CSP frame-ancestors limits embedding parents. X-Frame-Options provides simpler controls.",
      "Identify required partner integrations and test them before changing headers.",
    ],
  ),
  article(
    "cookies",
    "browser",
    "cookies",
    [
      "Как работают cookies",
      "Сервер отправляет Set-Cookie. Браузер решает, когда сохранить запись и приложить её к последующим запросам, с учётом области и срока.",
      "Secure ограничивает передачу защищённым соединением. HttpOnly закрывает доступ из JavaScript. SameSite влияет на межсайтовые запросы. Некоторым настройкам интерфейса нужен доступ из скрипта.",
      "Проверьте назначение каждой записи. WEBGUARD отдельно учитывает известные имена сессионных cookies и не сохраняет значения.",
    ],
    [
      "How cookies work",
      "Servers send Set-Cookie. Browsers decide when to store cookies and attach them to subsequent requests based on scope and lifetime.",
      "Secure restricts transport, HttpOnly prevents JavaScript access and SameSite affects cross-site requests. Some interface preferences need script access.",
      "Review each cookie purpose. WEBGUARD recognizes common session names and discards cookie values.",
    ],
  ),
  article(
    "dnssec",
    "mail",
    "dns",
    [
      "Что такое DNSSEC",
      "DNSSEC позволяет проверить происхождение и целостность подписанных DNS-данных. Проверка опирается на цепочку доверия между зонами.",
      "Одна запись DNSKEY показывает опубликованный ключ. Для подтверждения WEBGUARD учитывает флаг AD в ответе валидирующего резолвера на запрос адреса.",
      "Если результат неизвестен, проверьте настройки зоны у DNS-оператора и запись DS у регистратора. Отсутствие AD не объясняет причину.",
    ],
    [
      "What DNSSEC means",
      "DNSSEC authenticates signed DNS data and protects its integrity through a chain of trust between zones.",
      "A DNSKEY record indicates a published key. WEBGUARD checks the AD flag returned by a validating resolver for address records.",
      "When inconclusive, review the zone with your operator and DS with the registrar. A missing AD flag alone does not explain the cause.",
    ],
  ),
  article(
    "email",
    "mail",
    "dmarc",
    [
      "Что такое SPF, DKIM и DMARC",
      "SPF описывает разрешённых отправителей для проверяемого почтового имени. DKIM связывает цифровую подпись сообщения с доменом. Селектор указывает, где искать открытый ключ.",
      "DMARC сопоставляет домен видимого отправителя с результатами SPF или DKIM и публикует политику для получателей. Режим p=none служит наблюдению.",
      "Уточните все каналы отправки у администратора. Укажите известный селектор для проверки наличия ключа. WEBGUARD не проверяет подписи отдельных писем.",
    ],
    [
      "SPF, DKIM and DMARC",
      "SPF describes authorized senders for a mail identity. DKIM binds a message signature to a domain. A selector locates the public key.",
      "DMARC checks alignment of the visible sender domain with SPF or DKIM and publishes a receiver policy. p=none supports monitoring.",
      "Inventory sending channels and supply a known selector to check key presence. WEBGUARD does not verify individual messages.",
    ],
  ),
  article(
    "improve",
    "research",
    "headers",
    [
      "Как повысить безопасность сайта",
      "Сохраните исходный отчёт и укажите назначение страницы. Начните с исправления подтверждённых проблем TLS и защищённой передачи данных.",
      "Меняйте по одному параметру. На тестовой копии проверьте вход, оплату, формы и внешние интеграции, если они используются.",
      "Повторите анализ, сохранив параметры и версию методики. Сравните результаты отдельных правил и полноту.",
    ],
    [
      "Improving site security",
      "Save the baseline and record page purpose. Address confirmed TLS and transport issues first.",
      "Change one setting at a time. Test sign-in, checkout, forms and integrations where applicable on staging.",
      "Repeat with the same settings and method version. Compare individual outcomes and coverage.",
    ],
  ),
  article(
    "score",
    "research",
    "observatory",
    [
      "Как интерпретировать рейтинг WEBGUARD",
      "Начните с полноты. При нехватке наблюдений число может существенно измениться после восстановления доступа к данным.",
      "Откройте категорию с низким баллом. Сопоставьте ожидаемое и полученное значения и оцените последствия для вашего сайта.",
      "Методика WEBGUARD авторская. Цифры других анализаторов нельзя переносить на эту шкалу напрямую. Ссылка ниже показывает пример другой системы оценки.",
    ],
    [
      "Reading the WEBGUARD score",
      "Start with coverage. If observations are missing the number can change substantially once data becomes available.",
      "Open a low-scoring category. Compare expected and observed values and consider consequences for your site.",
      "WEBGUARD uses its own method. Scores from other tools cannot be transferred directly. The reference below illustrates a different scoring system.",
    ],
  ),
]
