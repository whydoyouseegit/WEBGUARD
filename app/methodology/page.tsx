"use client"
import { useLang } from "@/components/ui/lang"
import { policy, ids } from "@/config/scoring"
import { categories } from "@/lib/scoring"
import { disclaimer, labels } from "@/locales/labels"
import { sources } from "@/config/sources"
export default function Methodology() {
  const { l, t } = useLang()
  const reasons = [
    t("Подлинность сервера и защита трафика.", "Server identity and transport protection."),
    t("Правила поведения браузера.", "Browser enforcement policies."),
    t("Область действия сессии.", "Session scope."),
    t("Доверие к адресации и отправителям.", "Trust in addressing and senders."),
    t("Ресурсы и формы главной страницы.", "Homepage resources and forms."),
    t("Служебные сведения в ответе.", "Implementation details in the response."),
  ]
  return (
    <div className="wrap page">
      <article className="prose">
        <h1>
          {t("Методика", "Scoring")} <i>{t("оценки", "method")}</i>
        </h1>
        <p>WEBGUARD Security Score · v{policy.version}</p>
        <p>
          {t(
            "Цель исследования состоит в том, чтобы измерять изменения конфигурации сайта по воспроизводимым публичным признакам. Веса отражают авторскую оценку значимости настроек. Они не откалиброваны на частоте инцидентов.",
            "The goal is to measure configuration changes through repeatable public observations. Weights reflect the author's judgement of importance and have not been calibrated against incident rates.",
          )}
        </p>
        <h2>{t("Архитектура", "Architecture")}</h2>
        <div className="diagram">
          {[
            "Next.js",
            t("Сессия и права", "Session and permission"),
            "Node.js · TLS / DNS / HTTP",
            t("Анализаторы", "Analyzers"),
            "PostgreSQL",
            t("Отчёт", "Report"),
          ].map((s, i) => (
            <div className="row" key={s}>
              {i > 0 && "→"}
              <span>{s}</span>
            </div>
          ))}
        </div>
        <p>
          {t(
            "Владелец заранее разрешил стандартные проверки WEBGUARD и стендов LOW и HIGH. Для других сайтов нужно подтвердить доступ. Сервер запрашивает главную страницу и записи DNS. Модули используют общие наблюдения. Предположения о технологиях не снижают оценку.",
            "The owner has authorized standard reviews of WEBGUARD, LOW and HIGH. Other sites require verification. The server reads the homepage and DNS records. Modules share these observations. Technology estimates carry no penalty.",
          )}
        </p>
        <h2>{t("Вес и назначение проверок", "Weights and purpose")}</h2>
        {categories.map((k, i) => (
          <details className="check" key={k}>
            <summary>
              {k === "dns" ? "DNS + Email" : labels[k][l]} · {policy.weights[k]}%
            </summary>
            <div>
              <p>{reasons[i]}</p>
              {ids
                .filter((id) => policy.rules[id][0] === k)
                .map((id) => (
                  <span key={id} className="tag mr-2 mb-2">
                    {id} × {policy.rules[id][1]}
                  </span>
                ))}
            </div>
          </details>
        ))}
        <div className="panel texture">
          <h2>S = 100 × Σ(wᵢ × pᵢ) / Σ(wᵢ)</h2>
          <p>
            {t(
              "Внутри группы вес правила равен доле его баллов в сумме весов определённых правил группы. Эту долю умножаем на вес группы и получаем wᵢ. Для pᵢ берём 1 за прохождение, 0,5 за частичное соответствие и 0 за недостаток. Пустые группы исключаем, итог округляем до целого.",
              "Divide each rule's points by the sum of known rule weights in its group, then multiply by the group weight to obtain wᵢ. Use pᵢ of 1 for a pass, 0.5 for partial and 0 for failure. Exclude empty groups and round the final score.",
            )}
          </p>
          <dl>
            {policy.bands.map(([n, g], i) => (
              <div key={g}>
                <dt>{g}</dt>
                <dd>
                  {n}–{i ? policy.bands[i - 1][0] - 1 : 100}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <h2>{t("Полнота и достоверность", "Coverage and confidence")}</h2>
        <p>
          {t(
            "Неприменимые правила, наблюдения с нулевым весом и предупреждения без вывода исключаются. Неизвестный результат не даёт баллов и остаётся в знаменателе полноты. Полнота равна доле известных среди применимых взвешенных проверок, округлённой вниз.",
            "Not applicable checks, zero-weight observations and advisory warnings are excluded. Unknowns earn no credit and stay in the coverage denominator. Coverage is the share of known outcomes among applicable weighted checks, rounded down.",
          )}
        </p>
        <p>
          {t(
            "Буква появляется при полноте от 70%, минимум пяти определённых результатах и наличии данных в группах TLS и HTTP. От 90% полнота считается высокой. Это порог интерпретации, а не статистический доверительный интервал.",
            "Grades require at least 70% coverage, five known outcomes and evidence from both TLS and HTTP. High coverage starts at 90%. These thresholds are interpretive and do not estimate statistical confidence.",
          )}
        </p>
        <h2>{t("Как читать риск", "Reading risk")}</h2>
        <p>
          {t(
            "Критический риск означает подтверждённую ошибку срока, имени или доверия сертификата и ограничивает балл до 29. Высокий риск касается передачи данных и сессий, средний отражает значимые ограничения защиты браузера и почты, низкий указывает на настройку для пересмотра. Информационные строки дают контекст.",
            "Confirmed certificate date, name or trust errors are critical and cap the score at 29. High risk concerns transport or sessions, medium concerns browser or mail protections and low suggests settings for review. Informational rows provide context.",
          )}
        </p>
        <h2>{t("Сопоставление инструментов", "Related tools")}</h2>
        <p>
          <a href={sources.labs}>Qualys SSL Labs</a>{" "}
          {t("анализирует SSL/TLS публичного сервера.", "analyzes SSL/TLS on public servers.")}{" "}
          <a href={sources.security}>Security Headers</a>{" "}
          {t("оценивает HTTP-заголовки.", "reviews HTTP headers.")}{" "}
          <a href={sources.observatory}>MDN HTTP Observatory</a>{" "}
          {t(
            "публикует свою методику тестов и начисления баллов.",
            "publishes its own tests and scoring system.",
          )}
        </p>
        <p>
          {t(
            "WEBGUARD связывает результаты нескольких групп с приватной историей. Для сравнения фиксируйте версию методики, назначение страницы, настройки почты и доступность данных. Эти инструменты используют разные шкалы. Сравнительных измерений точности не проводилось.",
            "WEBGUARD combines several groups with private history. Keep method version, page purpose, mail settings and data availability consistent. The tools use different scales. Comparative accuracy has not been measured.",
          )}
        </p>
        <h2>{t("Проверка ссылки для посетителей", "Link checks for visitors")}</h2>
        <p>
          {t(
            "В гостевом режиме браузер разбирает адрес и определяет основной домен. Он проверяет имя и его родительские домены вплоть до основного по списку ",
            "Visitor mode parses the address in the browser. The hostname and its parents down to the registrable domain are checked against the list from ",
          )}
          <a href="https://cert.pl/en/warning-list/" rel="noreferrer" target="_blank">
            CERT Polska
          </a>
          .
        </p>
        <p>
          {t(
            "Совпадение со списком, расхождение с ожидаемым доменом или данные перед знаком @ вызывают предупреждение об отказе от перехода. HTTP, нестандартный порт, смешение алфавитов и вложенные адреса требуют внимания. Это отдельные признаки. Балл конфигурации для ссылки не рассчитывается. Отсутствие совпадений не гарантирует безопасность.",
            "List matches, an unexpected domain or user information before @ trigger an avoid-opening warning. HTTP, unusual ports, mixed scripts and nested links call for review. There is no configuration score for links. No matches cannot guarantee safety.",
          )}
        </p>
        <h2>{t("Границы анализа", "Scope")}</h2>
        <p>
          {t(
            "Скрипты не исполняются. Закрытые страницы, логика приложения, исходный код, все варианты DNS и протоколы старше TLS 1.2 остаются вне проверки. Состояние CDN может зависеть от точки наблюдения.",
            "Scripts are not executed. Private pages, application logic, source code, exhaustive DNS coverage and protocols older than TLS 1.2 are outside scope. CDN responses may vary by location.",
          )}{" "}
          {disclaimer[l]}
        </p>
      </article>
    </div>
  )
}
