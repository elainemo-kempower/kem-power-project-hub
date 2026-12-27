# Role access matrix

`Yes` full access, a scoped word means limited access, `-` means no access or not specified in the spec.

| Feature | Technician | Tech lead | Project manager | Finance manager | Admin |
|---|---|---|---|---|---|
| **Time and profile** | | | | | |
| Punch in and out | Yes | Yes | - | - | Yes |
| Own profile, hours, pay | Own | Own | Own | - | All |
| Sign off team hours | - | Project team | View | - | Yes |
| Upload daily reports | - | Yes | - | - | Yes |
| **Projects and people** | | | | | |
| Projects page | Overview | Overview | Full | Cost summary | Full |
| Dashboard map | Yes | Yes | Yes | - | Yes |
| Create and manage projects | - | - | Own dept | - | Yes |
| Add users | - | - | Tech, lead | - | All |
| Assign, transfer, remove techs | - | - | Yes | - | Yes |
| Assign certification tags | - | - | Yes | - | Yes |
| **Equipment, tools, costs** | | | | | |
| Equipment page | Overview | Overview | Manage | - | Manage |
| Add and assign high-value assets | - | - | Yes | - | Yes |
| See project's assigned assets | - | Own project | Yes | Cost only | Yes |
| Add tools and purchases | Assigned | Assigned | Yes | - | Yes |
| Add travel and misc costs | - | - | Yes | - | Yes |
| View project cost | - | - | Yes | Yes | Yes |
| Generate cost graphs | - | - | Yes | Yes | Yes |

**Tech lead** is a per-project designation on top of the Technician role, assigned by a Project Manager.

## Open decisions

Resolve these before building the related features, and record the answers here.

- Can Project Managers see pay rates?
- Does the Finance Manager have their own profile page, and can they see the Equipment page?
- Which roles can a Project Manager add (technicians and leads only)?
- What happens to a technician's logged hours when they are removed from a project?
- Who may edit a time entry after it is signed off?
- Can a Project Manager belong to several departments and create projects in all of them?

## Where each rule is enforced

The navigation (`src/lib/nav.ts`) only hides links. Real enforcement is the proxy, checks inside each page and action, and row-level security with grants in the database.