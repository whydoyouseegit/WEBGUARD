<div align="center">
  <img src="app/icon.svg" width="92" height="92" alt="WEBGUARD logo" />
  <h1>WEBGUARD</h1>
  <p><strong>Безопасность веб-ресурсов. Измеримо, наглядно, воспроизводимо.</strong></p>
  <p>Автоматизированный анализ конфигурации сайтов и проверка подозрительных ссылок.</p>
  <p>
    <a href="https://webguard.daxynpao.com/"><img src="https://img.shields.io/badge/WEBGUARD-Открыть_сайт-8b7cf6?style=for-the-badge&logo=vercel&logoColor=white" alt="Открыть сайт"></a>
    <a href="https://webguard.daxynpao.com/scan"><img src="https://img.shields.io/badge/Начать_анализ-202027?style=for-the-badge" alt="Начать анализ"></a>
    <a href="https://webguard.daxynpao.com/report/demo"><img src="https://img.shields.io/badge/Демо_отчёт-202027?style=for-the-badge" alt="Демоотчёт"></a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Version-1.0.0-8b7cf6?style=flat-square" alt="Version 1.0.0">
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs" alt="Next.js 16">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL">
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-8b7cf6?style=flat-square" alt="MIT"></a>
  </p>
  <img src="docs/screenshots/live/01-home.webp" width="100%" alt="Главная страница WEBGUARD">
</div>

---

## О проекте

**WEBGUARD** — программный комплекс для анализа публичной конфигурации веб-ресурсов. Он помогает владельцам сайтов выявлять недостатки настроек, понимать причины замечаний и отслеживать изменения уровня защиты. Для посетителей предусмотрена отдельная проверка ссылок без перехода на проверяемый сайт.

Проект разработан как научная работа для XX Всероссийского конкурса информационных технологий и информационной безопасности «Интеллектуальная Россия».

| Возможность | Описание |
| :--- | :--- |
| Анализ конфигурации | TLS, HTTP-заголовки, cookies, DNS, почтовые политики, HTML и признаки технологий |
| Оценка | Авторская модель рейтинга, результаты правил и рекомендации по исправлению |
| Сравнение | История проверок и сравнение результатов одного домена |
| Экспорт | PDF, JSON и CSV из приватного отчёта |
| Проверка ссылки | Анализ адреса в браузере, сравнение с ожидаемым доменом и проверка по индексу предупреждений |
| Интерфейс | Адаптивный дизайн, русский и английский языки |

## Интерфейс

Актуальные снимки действующего сайта, сделанные в Chromium с разрешением 1920×1080 и сохранённые в WebP. Главная страница показана выше.

### Анализ сайта

<a href="https://webguard.daxynpao.com/scan"><img src="docs/screenshots/live/02-scan.webp" width="100%" alt="Актуальная страница анализа WEBGUARD"></a>

### Остальные разделы

| Раздел | Ссылка |
| :--- | :--- |
| Отчёт и рекомендации | [Открыть демоотчёт](https://webguard.daxynpao.com/report/demo) |
| Проверка ссылки | [Режим посетителя](https://webguard.daxynpao.com/scan?mode=visitor) |
| История | [Открыть историю](https://webguard.daxynpao.com/history) |
| Сравнение | [Открыть сравнение](https://webguard.daxynpao.com/compare) |
| База знаний | [Открыть](https://webguard.daxynpao.com/knowledge) |
| Методология | [Открыть](https://webguard.daxynpao.com/methodology) |

## Попробовать WEBGUARD

### Режим владельца

Откройте [страницу анализа](https://webguard.daxynpao.com/scan) и выберите один из публичных тестовых сайтов:

| Профиль | Адрес |
| :--- | :--- |
| WEBGUARD | [webguard.daxynpao.com](https://webguard.daxynpao.com/) |
| LOW | [wbtestlow.daxynpao.com](https://wbtestlow.daxynpao.com/) |
| HIGH | [wbtesthigh.daxynpao.com](https://wbtesthigh.daxynpao.com/) |

Для этих трёх адресов предварительно разрешена стандартная проверка главной страницы. Для других сайтов требуется подтверждение владения через DNS TXT или HTTPS-файл. Разрешённые адреса задаются в [config/public-sites.ts](config/public-sites.ts).

### Режим посетителя

Выберите [«Я посетитель»](https://webguard.daxynpao.com/scan?mode=visitor), вставьте ссылку и при необходимости укажите ожидаемый официальный домен. Проверка выполняется в браузере без посещения проверяемого сайта; результат можно сохранить в JSON или распечатать.

### Демонстрация и лабораторный стенд

1. Откройте [готовый демоотчёт](https://webguard.daxynpao.com/report/demo) и изучите оценку, HTTP-заголовки и рекомендации.
2. В локально запущенном приложении выполните проверки лабораторных профилей минимальной и расширенной защиты.
3. Перейдите к истории и сравнению, чтобы оценить изменения. Экспортируйте приватный отчёт в PDF, JSON или CSV.

Стенд запускает временные сайты локально. Его запуски исключаются из публичной статистики. [Пример PDF](docs/samples/webguard-ru.pdf) · [Пример JSON](docs/samples/webguard.json) · [Пример CSV](docs/samples/webguard.csv).

## Архитектура

```mermaid
flowchart LR
    UI["Next.js · RU / EN"] --> API["HTTP API · Zod"]
    UI --> Visitor["Проверка ссылки в браузере"]
    Visitor --> Feed["Индекс предупреждений CERT Polska"]
    API --> Auth["Сессия и проверка прав"]
    Auth --> DB[("PostgreSQL / Neon")]
    DB --> Worker["Обработчик задач"]
    Worker --> Scan["7 модулей анализа"]
    Scan --> Score["Правила и оценка"]
    Score --> DB
    DB --> Report["Отчёт · PDF / JSON / CSV"]
```

**Технологии:** Next.js App Router, React, TypeScript, PostgreSQL, Drizzle ORM, Zod, Cheerio, Recharts, Motion, React PDF, Vitest и Playwright. Облачное развёртывание — Vercel и Neon.

## Локальный запуск

Для Windows x64 установите **Node.js 24**, npm и Git. Выполните в PowerShell:

```powershell
git clone https://github.com/whydoyouseegit/WEBGUARD.git
cd WEBGUARD
npm ci
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/local-db.ps1
npm run db:migrate
npm run build
npm run start
```

Откройте [127.0.0.1:3000](http://127.0.0.1:3000/). Для следующих запусков сохраните `.env.local` и `.work/data`; если БД остановлена, повторите запуск `scripts/local-db.ps1`. Для разработки вместо production-сервера используйте `npm run dev`.

На Linux/macOS или при собственной базе настройте `.env.local` по [шаблону](.env.example), укажите подключение к PostgreSQL и пропустите Windows-скрипт. Подробнее — [руководство по развёртыванию](docs/deployment.md).

## Тестирование

| Команда | Назначение |
| :--- | :--- |
| `npm run typecheck` | Проверка TypeScript |
| `npm test` | Модульные тесты и локальные HTTP(S)-соединения |
| `npm run test:db` | Тестирование отдельной локальной БД |
| `npm run e2e` | Браузерные тесты Playwright |
| `npm run experiment` | Воспроизведение лабораторной серии и обновление результатов |
| `node scripts/screenshots.mjs` | Создание снимков запущенного локального приложения |

Для E2E и снимков нужен Chromium (`npx playwright install chromium`) или установленный Chrome с `WG_CHROME=chrome`. Не запускайте два сервера на одном порту.

## Документация

| Раздел | Материалы |
| :--- | :--- |
| Система | [Архитектура](docs/architecture.md) · [Алгоритмы](docs/algorithms.md) · [API](docs/api.md) |
| Исследование | [Методология](docs/methodology.md) · [Эксперименты](docs/experiments.md) · [Источники](docs/sources.md) |
| Безопасность | [Защита комплекса](docs/security.md) · [Ограничения](docs/limitations.md) |
| Разработка | [Модель данных](docs/database.md) · [Развёртывание](docs/deployment.md) · [Тестирование](docs/testing.md) |
| Демонстрация | [Тестовые сайты](test-sites/README.md) · [Архив снимков](docs/screenshots/) · [Экспорт](docs/samples/) |

## Ограничения

WEBGUARD анализирует конфигурацию, а не гарантирует безопасность ресурса. Проверка не является пентестом: отсутствует обход страниц, вход в аккаунты и исполнение JavaScript проверяемого сайта. Рейтинг основан на авторской системе правил и доступных наблюдениях; даже максимальная оценка не исключает уязвимости. Гостевой режим также не гарантирует безопасность ссылки.

При самостоятельном размещении настройте список разрешённых доменов. Не публикуйте `.env.local`, содержимое `.work` и ключи доступа.

## Авторство

**Автор:** Коростелев Георгий Андреевич — Прикладная информатика, 26-ПИ-01.  
**Научный руководитель:** Капустин Сергей Алимович, кандидат технических наук, доцент.

[GitHub автора](https://github.com/whydoyouseegit)

## Лицензия

Код распространяется под [MIT](LICENSE). Шрифты имеют собственные лицензии: [Noto Sans](fonts/LICENSE), [Unbounded](test-sites/wbtesthigh/public/font-license.txt). Лицензия кода не распространяется на фотографии, иллюстрации и логотипы.

---

<p align="center"><strong>WEBGUARD</strong> · <a href="https://webguard.daxynpao.com/">webguard.daxynpao.com</a></p>
