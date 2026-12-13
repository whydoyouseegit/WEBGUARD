# Источники и назначение

## Проверки и база знаний

- [OWASP Top 10](https://owasp.org/www-project-top-ten/) даёт контекст рисков приложений. [OWASP HTTP Headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) используется для трактовки заголовков.
- В разделах про обработку данных и встраивание использованы [OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) и [Clickjacking Defense](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html).
- Границы исходящих соединений определены с учётом [OWASP SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
- [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446), [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280) и [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525) описывают TLS, сертификаты и проверку имени. Поведение HTTP рассматривается по [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110).
- Для политик браузера использованы материалы MDN о [TLS](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security), [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), [HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security) и [Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
- Разбор зависимостей опирается на документы MDN о [смешанном содержимом](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Mixed_content), [SRI](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity) и [формах](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form).
- Валидация DNS описана в [RFC 4035](https://www.rfc-editor.org/rfc/rfc4035), политика CAA в [RFC 8659](https://www.rfc-editor.org/rfc/rfc8659). Для полей JSON используется [Google Public DNS](https://developers.google.com/speed/public-dns/docs/doh/json).
- Для почты применяются [RFC 7505 о Null MX](https://www.rfc-editor.org/rfc/rfc7505), [RFC 7208 о SPF](https://www.rfc-editor.org/rfc/rfc7208), [RFC 6376 о DKIM](https://www.rfc-editor.org/rfc/rfc6376) и [RFC 9989 о DMARC](https://www.rfc-editor.org/rfc/rfc9989). Автоматизированный разбор ограничен подмножеством форматов.

## Проверка ссылок для посетителей

[Список предупреждений CERT Polska](https://cert.pl/en/warning-list/) предоставляет активные доменные записи. Список имеет региональную специфику и не гарантирует обнаружение всех угроз. [WHATWG URL](https://url.spec.whatwg.org/) описывает разбор URL в браузере. [Unicode TR39](https://www.unicode.org/reports/tr39/) рассматривает похожие символы и смешение письменностей. WEBGUARD применяет ограниченную эвристику для трёх алфавитов. Рекомендации посетителям учитывают [памятку FTC о фишинге](https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams).

## Аналоги и реализация

[Qualys SSL Labs](https://www.ssllabs.com/ssltest/), [Security Headers](https://securityheaders.com/) и [MDN Observatory](https://developer.mozilla.org/en-US/observatory/docs/tests_and_scoring) использованы для описания аналогов. Оценки этих систем не запрашиваются и не импортируются. Веса и шкала WEBGUARD авторские.

Для исполнения использованы [After в Next.js](https://nextjs.org/docs/app/api-reference/functions/after), [CSP в Next.js](https://nextjs.org/docs/app/guides/content-security-policy), [ограничения Vercel](https://vercel.com/docs/functions/limitations) и [подключение Neon](https://neon.com/docs/connect/connect-from-any-app).

## Визуальный референс

[Veroid](https://veroid.net/) изучен в Chrome на 1440 и 390 пикселях. На широком экране измерена область содержимого 1200 пикселей, применены близкие принципы контраста, текстуры, наклонной типографики, волнистой линии и раскрывающихся вопросов. В WEBGUARD собственный логотип и SVG-иллюстрация. Навигация раскрыта на широком экране, статистика вынесена ниже формы. У Veroid на первом экране использовались карточки справа и меню за кнопкой. Исходные материалы сайта в проект не включены.

Шрифты интерфейса распространяются как пакеты Fontsource. Для PDF приложен [Noto Sans](https://github.com/notofonts/noto-fonts) с файлом лицензии в fonts/LICENSE. Иконки интерфейса предоставлены Lucide.
