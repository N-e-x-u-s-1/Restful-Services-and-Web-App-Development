# FSM Database ERD

```mermaid
erDiagram
    users ||--o{ fire_extinguishers : creates
    users ||--o{ inspections : schedules
    users ||--o{ inspections : inspects
    users ||--o{ maintenance_logs : performs
    users ||--o{ notifications : receives
    fire_extinguishers ||--o{ inspections : has
    fire_extinguishers ||--o{ maintenance_logs : has

    users {
        uuid id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar password_hash
        varchar role
        boolean email_verified
        timestamptz created_at
    }

    fire_extinguishers {
        uuid id PK
        varchar serial_number UK
        varchar location
        varchar type
        varchar size
        date installation_date
        date expiry_date
        varchar status
        uuid created_by FK
    }

    inspections {
        uuid id PK
        uuid extinguisher_id FK
        date scheduled_date
        time scheduled_time
        varchar status
        uuid scheduled_by FK
        uuid inspector_id FK
    }

    maintenance_logs {
        uuid id PK
        uuid extinguisher_id FK
        varchar action_taken
        date maintenance_date
        text issues_identified
        text notes
        uuid inspector_id FK
    }

    notifications {
        uuid id PK
        uuid user_id FK
        varchar title
        text message
        boolean read
    }
```

## Roles

- **admin** — users, settings, reports, full CRUD
- **inspector** — inspections, maintenance logging
- **user** — view status, schedule inspections
