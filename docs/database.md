# Хранилище

Drizzle использует PostgreSQL через pg. В рабочей среде предусмотрена строка подключения Neon. Модель задана в `lib/database/schema.ts`. Миграция `drizzle/0000_true_multiple_man.sql` создаёт десять таблиц. Метаданные Drizzle сохранены рядом.

```mermaid
erDiagram
  sessions ||--o{ domains : owns
  domains ||--o{ domain_verifications : authorizes
  sessions ||--o{ scans : starts
  scoring_versions ||--o{ scans : scores
  scans ||--|{ scan_modules : runs
  scans ||--o{ scan_results : produces
  scans ||--o{ findings : highlights
  scans ||--o| reports : completes
  sessions ||--o{ reports : owns
  sessions o|--o{ audit_logs : records
  sessions {
    uuid id PK
    text hash UK
    timestamp expires_at
  }
  domains {
    uuid id PK
    uuid session_id FK
    text domain
  }
  domain_verifications {
    uuid id PK
    uuid domain_id FK
    text method
    timestamp verified_at
    timestamp expires_at
  }
  scans {
    uuid id PK
    uuid session_id FK
    text domain
    text version FK
    text state
    jsonb options
    jsonb rating
  }
  scan_modules {
    uuid scan_id FK
    text name
    int count
    int issues
  }
  scan_results {
    uuid scan_id FK
    text rule
    jsonb result
  }
  findings {
    uuid scan_id FK
    text rule
    text risk
  }
  scoring_versions {
    text version PK
    jsonb policy
    int parameters
  }
  reports {
    uuid scan_id PK
    uuid session_id FK
    jsonb details
  }
  audit_logs {
    uuid id PK
    uuid session_id FK
    text actor
    text event
  }
```

`scans.domain` хранит снимок имени независимо от срока подтверждения. Пара сессии и имени в domains уникальна. Для истории используются индексы сессии и даты, сессии с доменом и датой, состояния и даты. Проверка лимитов использует индекс субъекта, события и времени. Составные ключи защищают от дублирования модуля и правила.

## Обслуживание

- `npm run db:generate` создаёт новую миграцию после изменения схемы. Просмотрите SQL и сделайте резервную копию перед применением к существующим данным.
- `npm run db:migrate` применяет миграции и однократно записывает текущую версию весов и количество правил. При изменении содержимого методики нужен новый номер.
- `npm run db:clean` помечает зависшие задания и удаляет истёкшие сессии, отчёты, задания подтверждения и старые события. Также очистка вызывается после встроенных проверок и периодически в отдельном обработчике.
- По умолчанию RETENTION_DAYS равен 30. Сессия имеет фиксированную дату окончания, поэтому отчёт может стать недоступным до достижения предельного возраста. Запрос удаления отчёта удаляет проверку с каскадом модулей, результатов, замечаний и отчёта. Разрешение на домен сохраняется до истечения срока.
- Метрики на главной вычисляются для завершённых сохранённых проверок без профилей стенда. Удаление меняет агрегаты. Если внешних проверок нет, среднее время отсутствует.
