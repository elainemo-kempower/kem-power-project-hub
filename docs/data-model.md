# Data model (PostgreSQL)

Supabase keeps login accounts in its own `auth.users` table. `profiles` holds app data for each person and shares the same `id`.

Built so far (Sprint 1): `profiles`, `departments`, `user_departments`, and the `user_role` enum. All other tables arrive in later sprints.

```mermaid
erDiagram
    DEPARTMENTS ||--o{ USER_DEPARTMENTS : has
    PROFILES ||--o{ USER_DEPARTMENTS : in
    PROFILES ||--o{ PAY_RATES : paid
    PROFILES ||--o{ USER_CERTS : holds
    CERTIFICATIONS ||--o{ USER_CERTS : tagged
    CERTIFICATIONS ||--o{ PROJECT_REQUIRED_CERTS : needed
    PROJECTS ||--o{ PROJECT_REQUIRED_CERTS : requires
    DEPARTMENTS ||--o{ PROJECTS : owns
    PROFILES ||--o{ ASSIGNMENTS : assigned
    PROJECTS ||--o{ ASSIGNMENTS : staffs
    PROFILES ||--o{ TIME_ENTRIES : logs
    PROJECTS ||--o{ TIME_ENTRIES : charges
    EQUIPMENT ||--o{ EQUIPMENT_USE : assigned
    PROJECTS ||--o{ EQUIPMENT_USE : uses
    PROJECTS ||--o{ TOOLS : has
    PROFILES ||--o{ TOOLS : added
    PROJECTS ||--o{ TRAVEL : has
    PROJECTS ||--o{ MISC_COSTS : has
    PROJECTS ||--o{ DAILY_REPORTS : has

    PROFILES {
        uuid id PK
        text full_name
        text email
        text role
        uuid added_by FK
        timestamptz created_at
    }
    DEPARTMENTS {
        uuid id PK
        text name
    }
    USER_DEPARTMENTS {
        uuid user_id PK
        uuid department_id PK
    }
    PAY_RATES {
        uuid id PK
        uuid user_id FK
        numeric rate
        date effective_from
    }
    CERTIFICATIONS {
        uuid id PK
        text name
    }
    USER_CERTS {
        uuid user_id PK
        uuid certification_id PK
        uuid added_by FK
    }
    PROJECT_REQUIRED_CERTS {
        uuid project_id PK
        uuid certification_id PK
    }
    PROJECTS {
        uuid id PK
        text name
        uuid department_id FK
        text status
        numeric latitude
        numeric longitude
        uuid created_by FK
    }
    ASSIGNMENTS {
        uuid id PK
        uuid user_id FK
        uuid project_id FK
        boolean is_lead
        uuid assigned_by FK
    }
    TIME_ENTRIES {
        uuid id PK
        uuid user_id FK
        uuid project_id FK
        timestamptz punch_in
        timestamptz punch_out
        numeric rate_snapshot
        uuid signed_off_by FK
    }
    EQUIPMENT {
        uuid id PK
        text name
        text ownership
        numeric cost
        numeric usage_units
        timestamptz removed_at
        jsonb attributes
    }
    EQUIPMENT_USE {
        uuid id PK
        uuid equipment_id FK
        uuid project_id FK
        boolean counts_to_cost
        numeric cost_snapshot
    }
    TOOLS {
        uuid id PK
        uuid project_id FK
        uuid added_by FK
        text ownership
        numeric cost
        boolean counts_to_cost
        jsonb details
    }
    TRAVEL {
        uuid id PK
        uuid project_id FK
        text type
        numeric cost
        jsonb booking_details
    }
    MISC_COSTS {
        uuid id PK
        uuid project_id FK
        text description
        numeric cost
    }
    DAILY_REPORTS {
        uuid id PK
        uuid project_id FK
        uuid uploaded_by FK
        text file_url
    }
```

## Design notes

- **Roles:** the `user_role` enum has `technician`, `project_manager`, `finance_manager`, and `director_admin`. **Technician Lead is not a role.** It is the `is_lead` flag on an assignment, so one person can lead one project and be a regular technician on another.
- **Departments and certifications** are real tables with join tables, so Project Managers can be in several departments and projects can require certifications. Assignment rules check these tables.
- **Pay rates** have an effective date. `rate_snapshot` on time entries and `cost_snapshot` on equipment use freeze the cost when the entry is made, so later edits never change past project totals.
- **Ownership rules:** `ownership` is one of owned, purchased, or rented. `counts_to_cost` follows the rules: purchased for the project or rented counts toward project cost, previously owned does not. Travel and miscellaneous costs always count.
- **JSONB** is used only for `attributes` (equipment), `details` (tools), and `booking_details` (travel). Anything summed or filtered on is a typed column.
- **Equipment removal** is soft (`removed_at`), so history on past projects stays intact.
- **Statuses** for projects: Starting, In Progress, Paused, Complete.

## Rules for every new table

Each migration that creates a table must also:

1. `enable row level security`
2. grant privileges to `authenticated` and `service_role` (nothing to `anon` unless intended)
3. add the policies for each role

Without grants, queries fail with "permission denied for table", even when policies are correct.