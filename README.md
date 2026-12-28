# KEM Power Project Hub

An internal web app for KEM Power to manage projects, technician time, equipment, tools, travel, and project costs. Access is role-based: Technician, Project Manager, Finance Manager, and Director/Admin. Technician Lead is a per-project designation, not a role.

There is no public sign-up. An admin invites every user.

**Status:** early development (Sprint 1 and 2: foundations, login, roles). See `/docs` for the architecture, data model, access matrix, and sprint plan.

## Tech stack

| Layer | Tool |
|---|---|
| App | Next.js (App Router), TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| Database, auth, storage | Supabase (PostgreSQL, row-level security) |
| Hosting | Vercel |
| Source and CI | GitHub, GitHub Actions |
| Error monitoring | Sentry (added in Sprint 2) |

The repo and Vercel project are named `kem-power-project-hub`. The hosted Supabase project is `kem-power-hub-staging`.

## Prerequisites

- Node.js (current LTS) and npm
- Git
- Docker Desktop, running (needed for the local Supabase)
- VS Code (recommended) with the Prettier and ESLint extensions

## First-time setup

1. Clone the repo into a folder that is **not** synced by OneDrive:

   ```bash
   git clone https://github.com/YOUR_USER/kem-power-project-hub.git
   cd kem-power-project-hub
   ```

2. Install dependencies (this also installs the Supabase CLI):

   ```bash
   npm install
   ```

3. Start the local Supabase (database, auth, and local dashboard):

   ```bash
   npx supabase start
   npx supabase status
   ```

   `status` prints the local Project URL, keys, and the Studio URL.

4. Create `.env.local` in the project root (see [Environment variables](#environment-variables)) and fill it in from the `status` output.

5. Build the local database from the migrations:

   ```bash
   npx supabase db reset
   ```

6. Create the first user. In local Studio (Authentication, then Users, then Add user), add a user with an email and password and tick auto-confirm. Then promote it to admin in the SQL Editor:

   ```sql
   update public.profiles set role = 'director_admin' where email = 'you@example.com';
   ```

   Until the admin invite screen is implemented in Sprint 2, add additional local users through Studio in the same way. New users default to the `technician` role; use the SQL Editor to assign another role when needed.

7. Run the app in a **second terminal**:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000. Signed-out visitors are sent to `/login`.

## Daily commands

| Task | Command |
|---|---|
| Start local Supabase | `npx supabase start` |
| Stop local Supabase | `npx supabase stop` |
| Run the app | `npm run dev` |
| Lint | `npm run lint` |
| Type check | `npm run typecheck` |
| Rebuild local database from migrations | `npx supabase db reset` |

Restart `npm run dev` after changing `.env.local`.

## Environment variables

Names only. Never commit values.

| Name | Where it is used | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Project URL. Local: from `supabase status`. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | Public (anon or publishable) key. |
| `SUPABASE_SECRET_KEY` | Server only | Bypasses security rules. Never prefix with `NEXT_PUBLIC_`. Used for admin actions. |

Local values go in `.env.local` (ignored by Git). Hosted values are set in Vercel under Settings, Environment Variables, for Production and Preview. Redeploy after changing them.

## Database migrations

All schema changes are SQL files in `supabase/migrations/`. Never change the database by hand in a dashboard.

1. Create a migration:

   ```bash
   npx supabase migration new describe_the_change
   ```

2. Write the SQL in the new file. For every new table, include in the same file:
   - `alter table ... enable row level security;`
   - the `grant` statements for `authenticated` and `service_role`
   - the row-level security policies

   Without grants, queries fail with "permission denied for table", even if policies are correct.

3. Test locally:

   ```bash
   npx supabase db reset
   ```

4. Apply to the hosted staging database:

   ```bash
   npx supabase migration list --remote
   npx supabase db push --remote --dry-run
   npx supabase db push --remote
   ```

Do not edit a migration that has already been applied anywhere. Add a new one instead.

Merging to GitHub and deploying on Vercel does **not** apply migrations. `db push --remote` is a separate step.

## Branches and deployment

- Work on a feature branch, push it, and open a pull request into `main`.
- GitHub Actions runs lint and type checks on every push and pull request. Merging to `main` requires it to pass.
- Vercel builds a **Preview** for each pull request and deploys `main` to **Production**. Both currently use the staging Supabase project.
- Dependabot opens pull requests for dependency updates. Merge them when CI is green.

## Project structure

```
src/
  app/
    (app)/            Pages inside the app shell (dashboard, projects, ...)
    login/            Sign-in page and server actions
    layout.tsx        Root layout (fonts, metadata)
    globals.css       Theme colors and Tailwind setup
  components/         App shell, navigation, shared components
    ui/               shadcn/ui components
  lib/
    supabase/         Supabase clients (server, browser, proxy helper)
    auth.ts           Loads the signed-in user and role
    nav.ts            Navigation items by role
  proxy.ts            Redirects signed-out visitors to /login
supabase/
  migrations/         Database schema history
docs/                 Architecture, data model, access matrix, sprint plan
```

## Conventions

- On the server, check identity with `supabase.auth.getUser()`, never `getSession()`.
- Server code that reads the user must call `await io()` first and sit inside a `<Suspense>` boundary.
- Hiding a link in the navigation is cosmetic. Real protection is the proxy, checks in each page, and row-level security.
- Business and cost rules belong in server code or SQL, not in UI components.

## Troubleshooting

| Problem | Likely cause |
|---|---|
| `supabase start` fails with a Docker error | Docker Desktop is not running |
| "Missing module" errors after pulling | Run `npm install` |
| Red "profile could not be loaded" notice | Missing profile row, missing read policy, or missing table grants |
| "permission denied for table ..." | The table has no grants for `authenticated` |
| App ignores a changed `.env.local` value | Restart `npm run dev` |
| Hosted app ignores a changed variable | Redeploy on Vercel |
| Local database is out of sync with the branch | `npx supabase db reset` |

## More documentation

See the `/docs` folder for the system architecture, data model, role access matrix, and sprint plan. Contact for assistance if needed.