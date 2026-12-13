"use client"
import { useLang } from "@/components/ui/lang"
import { disclaimer } from "@/locales/labels"
export default function Terms() {
  const { l, t } = useLang()
  return (
    <div className="wrap page">
      <article className="prose">
        <h1>{t("Правила использования", "Terms of use")}</h1>
        <h2>{t("Разрешение", "Permission")}</h2>
        <p>
          {t(
            "Любой посетитель может запустить стандартный анализ WEBGUARD и стендов LOW и HIGH. Другие сайты проверяйте только с разрешения владельца. Технический доступ к DNS или файлу не заменяет такое разрешение. Локально можно проверить ссылку на любой публичный сайт.",
            "Anyone may run the standard review of WEBGUARD and the LOW and HIGH test sites. Only review other sites with the owner’s permission. Technical access to DNS or a file does not replace consent. Local link checks are available for any public website.",
          )}
        </p>
        <h2>{t("Допустимое использование", "Acceptable use")}</h2>
        <p>
          {t(
            "Не обходите лимиты, не создавайте нагрузку на чужие сайты и не используйте сервис для доступа к закрытым ресурсам. Остановите проверку, если разрешение отозвано.",
            "Respect limits, avoid burdening other sites and do not use the service to access private resources. Stop the review if permission is withdrawn.",
          )}
        </p>
        <h2>{t("Результаты", "Results")}</h2>
        <p>
          {disclaimer[l]}{" "}
          {t(
            "Сверяйте рекомендации с документацией и проверяйте изменения в тестовой среде. Не передавайте токены и приватные отчёты третьим лицам без разрешения.",
            "Check recommendations against documentation and test changes in staging. Keep tokens and private reports confidential.",
          )}
        </p>
      </article>
    </div>
  )
}
