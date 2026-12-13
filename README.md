<div align="center">

<a href="https://webguard.daxynpao.com/"><img src="docs/assets/webguard-banner.webp" width="100%" alt="WEBGUARD"></a>

<h1>WEBGUARD</h1>

<strong>Автоматизированный анализ безопасности веб-ресурсов</strong>

<p>Проверяйте конфигурацию сайтов, оценивайте риски и получайте понятные рекомендации.<br>Для владельцев веб-ресурсов и посетителей.</p>

<a href="https://webguard.daxynpao.com/"><img src="https://img.shields.io/badge/САЙТ-WEBGUARD-b9a2ff?style=for-the-badge&logo=vercel&logoColor=white&labelColor=19191f" alt="Сайт"></a>
<a href="https://github.com/whydoyouseegit/WEBGUARD/releases"><img src="https://img.shields.io/badge/РЕЛИЗЫ-GitHub-b9a2ff?style=for-the-badge&logo=github&logoColor=white&labelColor=19191f" alt="Релизы"></a>
<a href="docs/README.md"><img src="https://img.shields.io/badge/ДОКУМЕНТАЦИЯ-Docs-b9a2ff?style=for-the-badge&logo=readthedocs&logoColor=white&labelColor=19191f" alt="Документация"></a>

<p>
  <a href="docs/releases/v1.0.0.md"><img src="https://img.shields.io/badge/version-1.0.0-b9a2ff?style=flat-square&labelColor=19191f" alt="Version 1.0.0"></a>
  <img src="https://img.shields.io/badge/Next.js-16-19191f?style=flat-square&logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-19191f?style=flat-square&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-19191f?style=flat-square&logo=postgresql" alt="PostgreSQL">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-b9a2ff?style=flat-square&labelColor=19191f" alt="MIT"></a>
</p>

[Начать анализ](https://webguard.daxynpao.com/scan) · [Проверить ссылку](https://webguard.daxynpao.com/scan?mode=visitor) · [Демоотчёт](https://webguard.daxynpao.com/report/demo)

</div>

---

## 01 / О проекте

**WEBGUARD** — программный комплекс для неразрушающего анализа публичной конфигурации веб-ресурсов. Он объединяет автоматические проверки, авторскую модель оценки, рекомендации и историю результатов в едином интерфейсе.

Проект разработан как научная работа для XX Всероссийского конкурса информационных технологий и информационной безопасности «Интеллектуальная Россия».

<table>
<tr>
<td width="50%" valign="top">

**ДЛЯ ВЛАДЕЛЬЦЕВ**

Анализ настроек собственного веб-ресурса: TLS, HTTP, cookies, DNS, почтовые политики, HTML и признаки технологий. Отчёт показывает результаты правил и рекомендации.

[Начать анализ →](https://webguard.daxynpao.com/scan)

</td>
<td width="50%" valign="top">

**ДЛЯ ПОСЕТИТЕЛЕЙ**

Проверка адреса подозрительной ссылки в браузере без посещения проверяемого сайта. Сравнение с ожидаемым доменом и индексом предупреждений.

[Проверить ссылку →](https://webguard.daxynpao.com/scan?mode=visitor)

</td>
</tr>
</table>

## 02 / Возможности

| Модуль | Что анализируется |
| :--- | :--- |
| **SSL / TLS** | Сертификат, имя домена, сроки действия и доверие |
| **HTTP Security** | Защитные HTTP-заголовки и политики браузера |
| **Cookie Security** | Атрибуты cookies без записи их значений |
| **DNS Security** | DNS-записи и признаки валидации DNSSEC |
| **Email Security** | SPF, DMARC и наличие DKIM при заданном селекторе |
| **HTML Security** | Отдельные признаки конфигурации HTML и подключений |
| **Technologies** | Доступные признаки используемых технологий |

Помимо анализа: рейтинг и рекомендации, приватная история, сравнение проверок одного домена, экспорт PDF / JSON / CSV, интерфейс RU / EN и адаптивная вёрстка.

## 03 / Интерфейс

<a href="https://webguard.daxynpao.com/scan"><img src="docs/screenshots/live/02-scan.webp" width="100%" alt="Настройка анализа WEBGUARD"></a>

<sub>Настройка анализа. Снимок получен в Chromium, сохранены в WebP.</sub>

[Демоотчёт](https://webguard.daxynpao.com/report/demo) · [История](https://webguard.daxynpao.com/history) · [Сравнение](https://webguard.daxynpao.com/compare) · [База знаний](https://webguard.daxynpao.com/knowledge) · [Методология](https://webguard.daxynpao.com/methodology)

## 04 / Релиз

### WEBGUARD 1.0.0

Первая версия проекта с двумя режимами проверки, системой оценки, отчётами, лабораторным стендом и научной документацией.

| Материалы | Ссылка |
| :--- | :--- |
| Примечания к версии | [Release notes 1.0.0](docs/releases/v1.0.0.md) |
| Исходный код версии | [Скачать ZIP](https://github.com/whydoyouseegit/WEBGUARD/archive/204a426a19b597f18fe9c21b1dd0671179a48727.zip) |
| Публикации GitHub | [Releases](https://github.com/whydoyouseegit/WEBGUARD/releases) |
| Онлайн-версия | [webguard.daxynpao.com](https://webguard.daxynpao.com/) |

> Версия 1.0.0 указана в package.json. Отдельная публикация GitHub Release пока отсутствует. ZIP содержит исходный код, а не готовый установщик.

## 05 / Быстрый старт

**Онлайн.** Откройте [страницу анализа](https://webguard.daxynpao.com/scan). Для демонстрации доступны три предварительно разрешённых сайта:

| Профиль | Адрес |
| :--- | :--- |
| WEBGUARD | [webguard.daxynpao.com](https://webguard.daxynpao.com/) |
| LOW | [wbtestlow.daxynpao.com](https://wbtestlow.daxynpao.com/) |
| HIGH | [wbtesthigh.daxynpao.com](https://wbtesthigh.daxynpao.com/) |

Для других адресов в режиме владельца требуется подтверждение через DNS TXT или HTTPS-файл. Проверяется главная страница; разрешённые адреса задаются в [config/public-sites.ts](config/public-sites.ts).

**Локально.** Для Windows x64 установите Node.js 24, npm и Git. В PowerShell:

```powershell
git clone https://github.com/whydoyouseegit/WEBGUARD.git
cd WEBGUARD
npm ci
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/local-db.ps1
npm run db:migrate
npm run build
npm run start
```

Откройте [127.0.0.1:3000](http://127.0.0.1:3000/). Сохраните `.env.local` и `.work/data` для последующих запусков. При остановленной базе повторите запуск `scripts/local-db.ps1`. Для разработки вместо production-сервера используйте `npm run dev`.

На Linux/macOS или с собственной БД настройте PostgreSQL в `.env.local` по [шаблону](.env.example) и пропустите Windows-скрипт. Подробнее — [развёртывание](docs/deployment.md).

## 06 / Архитектура

```mermaid
flowchart LR
    UI["Next.js · RU / EN"] --> API["HTTP API · Zod"]
    UI --> Visitor["Проверка ссылки"]
    Visitor --> Feed["CERT Polska"]
    API --> Auth["Сессия и права"]
    Auth --> DB[("PostgreSQL / Neon")]
    DB --> Worker["Обработчик задач"]
    Worker --> Scan["7 модулей"]
    Scan --> Score["Правила и оценка"]
    Score --> DB
    DB --> Report["PDF / JSON / CSV"]
```

| Слой | Технологии |
| :--- | :--- |
| Интерфейс | Next.js App Router, React, TypeScript, Motion, Recharts |
| Сервер и анализ | Node.js, Zod, Cheerio |
| Хранилище | PostgreSQL, Drizzle ORM, Neon |
| Экспорт | React PDF, JSON, CSV |
| Проверка качества | Vitest, Playwright |
| Развёртывание | Vercel |

## 07 / Документация

Полное оглавление: **[WEBGUARD Documentation](docs/README.md)**.

| Раздел | Материалы |
| :--- | :--- |
| Система | [Архитектура](docs/architecture.md) · [Алгоритмы](docs/algorithms.md) · [API](docs/api.md) |
| Исследование | [Методология](docs/methodology.md) · [Эксперименты](docs/experiments.md) · [Источники](docs/sources.md) |
| Безопасность | [Защита комплекса](docs/security.md) · [Ограничения](docs/limitations.md) |
| Разработка | [Модель данных](docs/database.md) · [Развёртывание](docs/deployment.md) · [Тестирование](docs/testing.md) |
| Демонстрация | [Тестовые сайты](test-sites/README.md) · [Примеры экспорта](docs/samples/) |

Готовые примеры: [PDF](docs/samples/webguard-ru.pdf) · [JSON](docs/samples/webguard.json) · [CSV](docs/samples/webguard.csv).

## 08 / Тестирование

<details>
<summary><strong>Команды разработки и воспроизведения экспериментов</strong></summary>

| Команда | Назначение |
| :--- | :--- |
| `npm run typecheck` | Проверка TypeScript |
| `npm test` | Модульные тесты и локальные HTTP(S)-соединения |
| `npm run test:db` | Тестирование отдельной локальной БД |
| `npm run e2e` | Браузерные тесты |
| `npm run experiment` | Воспроизведение лабораторной серии |
| `node scripts/screenshots.mjs` | Снимки локального приложения |

Для E2E нужен Chromium (`npx playwright install chromium`) или Chrome с `WG_CHROME=chrome`. Не запускайте два сервера на одном порту.

Лабораторный стенд запускает временные сайты локально; его запуски исключаются из публичной статистики. Подробнее: [эксперименты](docs/experiments.md).

</details>

## 09 / Безопасность и ограничения

WEBGUARD не является пентестом и не гарантирует безопасность ресурса. Проверка не выполняет обход страниц, вход в аккаунты или JavaScript проверяемого сайта. Рейтинг основан на авторской системе правил и доступных наблюдениях; даже максимальная оценка не исключает уязвимости. Гостевой режим также не гарантирует безопасность ссылки.

При самостоятельном размещении настройте список разрешённых доменов. Не публикуйте `.env.local`, содержимое `.work` и ключи доступа.

[Методология](docs/methodology.md) · [Ограничения](docs/limitations.md) · [Защита комплекса](docs/security.md)

## 10 / Авторство

**Коростелев Георгий Андреевич** — автор проекта, Прикладная информатика, 26-ПИ-01.  
**Капустин Сергей Алимович** — научный руководитель, кандидат технических наук, доцент.

[GitHub автора](https://github.com/whydoyouseegit)

## Лицензия

Исходный код распространяется под [MIT](LICENSE). Шрифты имеют собственные лицензии: [Noto Sans](fonts/LICENSE), [Unbounded](test-sites/wbtesthigh/public/font-license.txt). Лицензия кода не распространяется на фотографии, иллюстрации и логотипы.

---

<div align="center">
  <img src="app/icon.svg" width="42" height="42" alt="WEBGUARD">
  <p><strong>WEBGUARD</strong></p>
  <p><a href="https://webguard.daxynpao.com/">Website</a> · <a href="https://github.com/whydoyouseegit/WEBGUARD/releases">Releases</a> · <a href="docs/README.md">Documentation</a></p>
</div>
