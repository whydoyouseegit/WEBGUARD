"use client"
import { useLang } from "@/components/ui/lang"
export default function Privacy() {
  const { t } = useLang()
  return (
    <div className="wrap page">
      <article className="prose">
        <h1>{t("Конфиденциальность", "Privacy")}</h1>
        <h2>{t("Проверка ссылки", "Link check")}</h2>
        <p>
          {t(
            "Режим «Я посетитель» работает в браузере. Сервер загружает список CERT Polska и выдаёт всем один набор хешей доменов. Ссылку и ожидаемый домен браузер сопоставляет локально. В WEBGUARD история этих проверок не сохраняется. Экспорт включает имя сайта без пути, логина и параметров.",
            "Visitor mode runs in the browser. The server retrieves the CERT Polska list and serves a common domain hash index. Your link and expected domain are compared locally. WEBGUARD keeps no visitor check history. Exports include the host without paths, user information or query parameters.",
          )}
        </p>
        <h2>{t("Полный анализ и история", "Full reviews and history")}</h2>
        <p>
          {t(
            "Кнопки WEBGUARD, LOW и HIGH запускают серверный анализ выбранного сайта. Его отчёт сохраняется в истории вашей сессии. Текст из поля проверки ссылок при этом не отправляется.",
            "The WEBGUARD, LOW and HIGH buttons run a server review of the selected site and save its report in your session history. The link checking field is not sent.",
          )}
        </p>
        <p>
          {t(
            "Идентификатор в cookie связывает браузер с отчётами. Язык сохраняется отдельно. Введённый адрес передаётся между страницами в памяти вкладки. Не вводите пароли или параметры запросов.",
            "A cookie links this browser to reports. Language is stored separately. The address temporarily moves between pages in tab memory. Never enter passwords or query parameters.",
          )}
        </p>
        <h2>{t("Обработка", "Processing")}</h2>
        <p>
          {t(
            "Сервер хранит домен, срок подтверждения, параметры анализа и отобранные результаты. Исходные HTML, значения cookies и полные TXT не сохраняются в отчёте. Для ограничения частоты используется журнал событий с псевдонимным ключом.",
            "The server stores the domain, verification expiry, settings and selected outcomes. Raw HTML, cookie values and full TXT records are excluded from reports. Rate limiting uses an event log with a pseudonymous key.",
          )}
        </p>
        <p>
          {t(
            "При полном анализе имя сайта передаётся системному DNS и Google Public DNS для получения записей. Сайт видит запросы сервера. При облачном размещении инфраструктуру предоставляют хостинг и оператор PostgreSQL. На главной показаны только совокупные показатели.",
            "During a full scan the site name goes to the system resolver and Google Public DNS for record lookup. The site sees server requests. Cloud hosting and PostgreSQL providers operate the deployed infrastructure. Only aggregate metrics appear on the homepage.",
          )}
        </p>
        <h2>{t("Удаление", "Deletion")}</h2>
        <p>
          {t(
            "По умолчанию срок сессии и максимальный срок хранения отчётов составляют 30 дней. Записи можно удалить раньше из истории. Удаление cookie лишает браузер доступа, но не удаляет отчёты с сервера немедленно. Загруженные файлы остаются у вас.",
            "Session and maximum report retention default to 30 days. Delete individual records in history. Clearing cookies removes browser access without immediately deleting server records. Downloaded files remain with you.",
          )}
        </p>
      </article>
    </div>
  )
}
