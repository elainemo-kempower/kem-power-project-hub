# Sprint plan

Two-week sprints starting Monday, Jan 4, 2027. Planned for about 17 productive hours per week (about 34 per sprint), committing about 30 hours and keeping the rest as buffer. Estimates are rough, so recalibrate after the first three sprints.

## Agile practices (solo)

| Practice | How |
|---|---|
| Backlog | One prioritized list in GitHub Projects. Stories written as "As a (role), I can (action) so that (result)". |
| Product owner | One real person, ideally a Project Manager from the pilot department, ranks the backlog and attends reviews. |
| Sprint planning | 45 minutes on day one. One-sentence sprint goal, stories pulled up to about 30 hours. |
| Mid-sprint check | 10 minutes at the end of week one. Cut scope if behind. |
| Sprint review | 30 minutes. Demo working software to the product owner. |
| Retrospective | 20 minutes. Compare actual to estimated hours. |
| Work in progress | At most two items at a time. |

**Definition of ready:** the story has acceptance criteria and an hour estimate.

**Definition of done:** works on staging, has tests for permission or cost logic, role rules checked with row-level security tests, works at phone width, and the README or notes are updated.

## Roadmap to the pilot

| Sprint | Dates | Epic and goal |
|---|---|---|
| 1 | Jan 4 to 15 | **Foundations:** deployed app, login, app shell |
| 2 | Jan 18 to 29 | **Users and access:** roles enforced in the database, admin invites users |
| 3 | Feb 1 to 12 | Company SSO sign-in |
| 4 | Feb 15 to 26 | Certifications, Project Manager adds technicians and leads |
| 5 | Mar 1 to 12 | **Projects:** create projects, statuses |
| 6 | Mar 15 to 26 | Required certifications, project views |
| 7 | Mar 29 to Apr 9 | Assignments, lead flag, transfer and remove |
| 8 | Apr 12 to 23 | **Time tracking:** punch in and out |
| 9 | Apr 26 to May 7 | Hours views |
| 10 | May 10 to 21 | Lead sign-off |
| 11 | May 24 to Jun 4 | Corrections and audit trail |
| 12 | Jun 7 to 18 | **Tools and purchases:** entry and ownership rules |
| 13 | Jun 21 to Jul 2 | Tools on profile, Project Manager view |
| 14 | Jul 5 to 16 | Edits and buffer |
| 15 | Jul 19 to 30 | **Hardening:** full security tests, mobile polish |
| 16 | Aug 2 to 13 | **Pilot prep:** seed data, training guide, feedback form |
| 17 | Aug 16 to 27 | Buffer and go-live for one department (about early September 2027) |

After the pilot: cost and equipment (cost engine, equipment rules, travel and misc costs), then Finance views, dashboard map, daily reports, offline punch queue, security review, and company-wide rollout (second half of 2028 at this pace).

## Sprint 1 (Jan 4 to 15): deployed app, login, empty shell

| Task | Hours |
|---|---|
| Create Next.js app with TypeScript, Tailwind, shadcn/ui, lint and Prettier | 3 |
| Deploy to Vercel with preview deploys | 2 |
| Supabase local dev and hosted staging projects | 2 |
| Supabase CLI and migrations in the repo | 3 |
| Email login and session handling | 6 |
| App shell with role-based navigation and responsive layout | 6 |
| Schema v1: profiles, departments, user_departments | 4 |
| CI with GitHub Actions | 3 |
| README and docs folder | 1 |
| **Total** | **30** |

## Sprint 2 (Jan 18 to 29): roles enforced, admin invites users

| Task | Hours |
|---|---|
| Spike: company SSO requirements and Supabase plan check | 3 |
| Row-level security foundation and helper function | 6 |
| Row-level security role test harness | 5 |
| Admin: invite users and assign role and departments | 8 |
| Own profile page | 4 |
| Sentry error monitoring | 2 |
| Permissions workshop with stakeholder | 2 |
| **Total** | **30** |

Sprints 3 and later are outlines. Split each into real stories at sprint planning.

## Related files

- `kem_backlog.csv` and `import_to_github.py` create the GitHub milestones and issues.
- The Sprint 1 and 2 implementation guide has step-by-step instructions.