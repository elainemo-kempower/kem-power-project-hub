# System architecture

KEM Power Project Hub is a single Next.js app on Vercel that uses Supabase for authentication, the PostgreSQL database, cost roll-ups, and file storage. Supabase projects: local (Docker) for development and `kem-power-hub-staging` (hosted).

```mermaid
flowchart TB
    client["Web client<br/>(responsive PWA)"]
    map["Map service<br/>(project sites)"]
    app["Next.js app on Vercel<br/>UI, server actions, API routes"]
    sentry["Sentry<br/>(error monitoring)"]
    sso["Company SSO<br/>(Entra or Google)"]

    subgraph supabase["Supabase"]
        auth["Auth and SSO<br/>roles carried in token"]
        db["PostgreSQL<br/>tables, JSONB, row-level security"]
        views["SQL cost views<br/>cost roll-ups, reports"]
        storage["File storage<br/>daily and job reports"]
    end

    client --> app
    client --> map
    app --> sentry
    app --> auth
    app --> db
    app --> storage
    db --> views
    auth --> sso
```

## How a request flows

1. The browser requests a page and sends its session cookies.
2. `src/proxy.ts` runs first. It refreshes the session and redirects signed-out visitors to `/login`.
3. The page or Server Action runs, calls `getUser()` to verify the token, and queries Supabase.
4. PostgreSQL row-level security decides which rows that user may read or change.

## Layers of protection

| Layer | What it does |
|---|---|
| Proxy | Redirects signed-out visitors early |
| Page and action checks | Verify the user and role with `getUser()` |
| Row-level security and grants | The database refuses data a role should not see |

Hiding a navigation link is cosmetic only.

## Key decisions

- **One codebase:** Next.js handles UI and server logic. There is no separate API service. One can be added later if integrations require it.
- **PostgreSQL with JSONB:** relational core for users, projects, assignments, time, and costs. JSONB only for genuinely flexible fields (equipment attributes, tool details, travel booking details).
- **Permissions in the database:** roles are enforced with row-level security, not only in application code.
- **Admin-only user creation:** no public sign-up. Admins invite users.
- **Mobile:** a responsive PWA, not native apps. Native apps can reuse the same Supabase backend later.
- **Cost logic in SQL:** views and functions roll up labor, tools, equipment, travel, and miscellaneous costs.