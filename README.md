# KEM Power Project Hub

An internal web app for KEM Power to manage projects, technician time, equipment, tools, travel, and project costs. Access is role-based: Technician, Project Manager, Finance Manager, and Director/Admin. Technician Lead is a per-project designation, not a role.

There is no public sign-up. An admin invites every user.

**Status:** Sprint 2 nearly complete. Login, row-level security, admin invites, user and department management, the profile page (some still being tested), and error monitoring are in place. The permissions workshop remains. Company SSO is deferred. See `/docs` for the architecture, data model, access matrix, and sprint plan.

## Tech stack

| Layer | Tool |
|---|---|
| App | Next.js (App Router), TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| Database, auth, storage | Supabase (PostgreSQL, row-level security) |
| Email | Custom SMTP (Rackspace) on staging, Mailpit locally |
| Hosting | Vercel |
| Source and CI | GitHub, GitHub Actions, Dependabot |
| Error monitoring | Sentry |

The repo and Vercel project are named `kem-power-project-hub`. The hosted Supabase project is `kem-power-hub-staging`.

## Prerequisites

- Node.js 26 and npm. Vercel, CI, and `engines` in `package.json` use the same version.
- Git
- Docker Desktop, running (needed for the local Supabase)
- VS Code (recommended) with the Prettier and ESLint extensions

The Supabase CLI (v3) is installed with the project's dependencies.

## First-time setup

1. Clone the repo into a folder that is **not** synced by OneDrive:

   ```bash
   git clone https://github.com/YOUR_USER/kem-power-project-hub.git
   cd kem-power-project-hub
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the local Supabase:

   ```bash
   npx supabase start
   npx supabase status
   ```

   `status` prints the local project URL, keys, and Studio URL.

4. Create `.env.local` in the project root and fill it in from the `status` output (see [Environment variables](#environment-variables)).

5. Build the local database from the migrations:

   ```bash
   npx supabase db reset
   ```

6. Create the first admin. In local Studio (Authentication, Users, Add user), add a user with an email and password and tick auto-confirm. Then run this in the SQL Editor:

   ```sql
   update public.profiles set role = 'director_admin' where email = 'you@example.com';
   ```

7. Run the app in a **second terminal**:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000. Signed-out visitors are sent to `/login`.

8. Add departments at `/admin/departments`, then invite other users at `/admin/users`.

## Daily commands

| Task | Command |
|---|---|
| Start local Supabase | `npx supabase start` |
| Stop local Supabase | `npx supabase stop` |
| Run the app | `npm run dev` |
| Lint | `npm run lint` |
| Type check | `npm run typecheck` |
| Database tests | `npx supabase test db` |
| Apply new migrations, keeping local data | `npx supabase migration up --local` |
| Rebuild the local database (wipes data) | `npx supabase db reset` |
| Check the Supabase config | `npx supabase config validate` |

Lint and type check print no errors when they pass. Restart `npm run dev` after changing `.env.local`.

## Environment variables

Names only. Never commit values.

| Name | Where it is used | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | Publishable key |
| `SUPABASE_SECRET_KEY` | Server only | Bypasses security rules. Never prefix with `NEXT_PUBLIC_`. Used to invite users. |

| `SENTRY_AUTH_TOKEN` | Build only (Vercel) | Uploads source maps. Locally it lives in `.env.sentry-build-plugin`, which must not be committed. |

Local values go in `.env.local` (ignored by Git). Hosted values are set in Vercel under Settings, Environment Variables, for Production and Preview. Redeploy after changing them.

## Roles and admin rules

| Action | Who can do it |
|---|---|
| Invite users and add departments | Admins (`director_admin`) |
| Edit a user's name and departments | Admins |
| Change a non-admin's role | Admins |
| Make or remove an admin | System administrator only, in the Supabase dashboard |
| Edit your own name | Every user, on `/profile` |

The database enforces the admin role rule with the `protect_admin_role` trigger. To make someone an admin, run this in the dashboard SQL editor:

```sql
update public.profiles set role = 'director_admin' where email = 'person@example.com';
```

Admins cannot change their own role in the app. Email addresses are not editable in the app.

## Invites and passwords

1. An admin invites a user at `/admin/users`.
2. The user opens the email and clicks the link, then **Accept invite** (`/auth/confirm`).
3. The user confirms their name and sets a password (`/set-password`).

Invite links work once and expire. Locally, emails are not sent: read them in Mailpit, usually at http://127.0.0.1:54324.

Passwords need at least 8 characters with an uppercase letter, a lowercase letter, a number, and a special character. The app also rejects obvious words and passwords with fewer than 5 different characters. The rules live in `src/lib/password.ts`; keep `supabase/config.jsonc` and the staging settings in step with them.

## Supabase settings

`supabase/config.jsonc` controls the **local** setup. Keep secrets in it as `env(...)` references. Do not run `config push` against staging, because the file points to localhost.

Set these by hand in the staging dashboard:

| Setting | Value |
|---|---|
| Site URL | The Vercel production address, with no trailing slash |
| New user sign-ups | Off (email sign-in stays on) |
| Password rules | Minimum 8; lowercase, uppercase, digits, and symbols |
| Invite email template | Copy of `supabase/templates/invite.html` |
| SMTP | Rackspace mailbox on `kemgroups.com`; password stored only in the dashboard |

### Email delivery

- Invite people at their current company addresses, not old `@kem-power.com` ones.
- `kemgroups.com` needs SPF, DKIM, and DMARC records. Check them with `nslookup -type=txt kemgroups.com` and `nslookup -type=txt _dmarc.kemgroups.com`, and confirm all three pass using Gmail's "Show original".
- One invite template serves every invite. After editing it, reload the page to confirm the subject saved.

## Error monitoring

Sentry reports browser and server errors. The production deployment has been verified for both.

| File | Purpose |
|---|---|
| `instrumentation-client.ts` | Browser setup |
| `sentry.server.config.ts` | Server setup |
| `instrumentation.ts` | Loads the server setup |
| `global-error.tsx` | Reports errors that crash the whole page |
| `next.config.ts` | Source map upload and the tunnel route |

- Browser reports go through the tunnel route (`tunnelRoute` in `next.config.ts`), which `src/proxy.ts` must exclude in its `matcher`.
- `dataCollection` in both setup files turns off user info, cookies, headers, request bodies, query strings, and local variables. Keep it that way: invite links carry tokens and the app holds employee data.
- Session Replay, tracing, and logs are not used.
- Preview deployments may block the tunnel with Vercel's login protection. Verify on production.

To send test errors, admins can open `/admin/sentry-test` (optional page, not in the sidebar) and check Sentry under **Issues**. Add the page before relying on this.

## Database migrations

All schema changes are SQL files in `supabase/migrations/`. Never change the schema by hand in a dashboard.

1. Create a migration:

   ```bash
   npx supabase migration new describe_the_change
   ```

2. Write the SQL in the new file. For every new table, include in the same file:
   - `alter table ... enable row level security;`
   - the `grant` statements for `authenticated` and `service_role`
   - the row-level security policies

   Without grants, queries fail with "permission denied for table", even if policies are correct.

3. Test locally, adding tests in `supabase/tests/` for new access rules:

   ```bash
   npx supabase db reset
   npx supabase test db
   ```

4. Apply to the hosted staging database:

   ```bash
   npx supabase migration list --remote
   npx supabase db push --dry-run --remote
   npx supabase db push --remote
   ```

Do not edit a migration that has already been applied anywhere. Add a new one instead.

Merging to GitHub and deploying on Vercel does **not** apply migrations. `db push --remote` is a separate step.

## Branches, CI, and deployment

1. Create a local feature branch from `dev`:

   ```bash
   git checkout dev
   git pull
   git checkout -b feat/short-name
   ```

2. When it works, merge it into `dev` and push:

   ```bash
   git checkout dev
   git merge feat/short-name
   git push
   ```

3. Wait for CI to pass on `dev`.
4. Merge `dev` into `main` through a pull request. This deploys to Production.

Other notes:

- GitHub Actions runs lint, type checks, and database tests on every push and pull request. Merging to `main` requires CI to pass.
- Vercel builds a **Preview** for `dev` and for pull requests, and deploys `main` to **Production**. Both currently use the staging Supabase project. A separate production database is planned before real employee data is added.
- Dependabot opens pull requests for dependency updates. Merge them when CI is green.

To test an invite on a Preview, copy the link from the email and replace its domain with the preview domain.

## Project structure

```
src/
  app/
    (app)/            Pages inside the app shell (dashboard, projects, ...)
      admin/          Admin only: users/ (with [id]/ edit page) and departments/
      profile/        Own profile and name editing
    auth/confirm/     Accept an invite
    set-password/     Confirm name and set a password
    login/            Sign-in page and server actions
    layout.tsx        Root layout (fonts, metadata)
    globals.css       Theme colors and Tailwind setup
  components/         App shell, navigation, auth card, password field
    ui/               shadcn/ui components
  lib/
    supabase/         Supabase clients (server, browser, admin, proxy helper)
    auth.ts           Loads the signed-in user and role
    nav.ts            Navigation items by role
    password.ts       Password rules
    require-admin.ts  Admin check for pages and actions
  proxy.ts            Runs the session check before each request
supabase/
  config.jsonc        Local Supabase settings
  migrations/         Database schema history
  templates/          Email templates
  tests/              Database (pgTAP) tests
docs/                 Architecture, data model, access matrix, sprint plan
```

## Conventions

- On the server, check identity with `supabase.auth.getUser()`, never `getSession()`.
- Server code that reads the user calls `await io()` and sits inside a `<Suspense>` boundary.
- Every admin page and action calls `requireAdmin()`.
- Users change their own name only through the `update_own_name` database function. Do not add a general "update own row" policy, which would let users change their role.
- Hiding a link in the navigation is cosmetic. Real protection is the proxy, checks in each page and action, and row-level security.
- Business and cost rules belong in server code or SQL, not in UI components.

## Troubleshooting

| Problem | Likely cause or fix |
|---|---|
| `supabase start` fails with a Docker error | Docker Desktop is not running |
| "address already in use" on port 54322 | Run `npx supabase stop`, or check `docker ps`. In CI, re-run the job. |
| "Missing module" errors after pulling | Run `npm install` |
| `npm audit` warns about `glob` through Sentry | Do not use `--force`; update when Sentry releases a fix |
| Red "profile could not be loaded" notice | Unapplied migrations (`npx supabase migration list --local`), a missing profile row, or missing grants |
| "permission denied for table ..." | The table has no grants for `authenticated` |
| Invite email never arrives | Check Authentication logs, the SMTP settings, SPF/DKIM/DMARC, and any bounce message |
| Wrong invite subject line | Fix the Subject on the Invite user template |
| "Admin roles can only be changed..." error | Change admin roles in the dashboard SQL editor |
| "Cannot find module 'lucide-react'" | Run `npm install` |
| Type error indexing `roleLabels` | Cast the value: `me.role as Role` |
| Sentry reports nothing from the browser | Check that the tunnel route is excluded from the proxy matcher and that no ad blocker is active |
| Sentry shows unreadable code | Check `SENTRY_AUTH_TOKEN` in Vercel, then redeploy |
| Invite link opens localhost from staging | Fix the Site URL, then send a new invite |
| App ignores a changed `.env.local` value | Restart `npm run dev` |
| Hosted app ignores a changed variable | Redeploy on Vercel |
| Local database is out of sync with the branch | `npx supabase db reset` |

## More documentation

See the `/docs` folder for the system architecture, data model, role access matrix, and sprint plan.