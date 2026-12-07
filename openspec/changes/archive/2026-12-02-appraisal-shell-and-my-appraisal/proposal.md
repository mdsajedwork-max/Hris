## Why

HRIS needs an appraisal module where each user sees only "what do I need to do now" for the current cycle. The module serves three roles (employee, supervisor, HR), so it is delivered as three changes. This first change builds the shared shell and the employee-facing **My Appraisal** area; `appraisal-team` and `appraisal-admin` follow.

## What Changes

- **Sidebar:** turn the single "Appraisal" link into an expandable group with three submenus — My Appraisal (`/appraisal/me`), Team Appraisals (`/appraisal/team`), Appraisal Admin (`/appraisal/admin`). Team and Admin are shown only when the mock current user is a supervisor / has the HR role.
- **Remove** the empty "My Performance" group under Self Service (it has no child links and overlaps with My Appraisal).
- **Mock domain + store:** one appraisal cycle with 8 stages (Setup → Topic Review → Self-Rating → Supervisor Rating → Calculation → Result Published → Dispute Window → Closed), a mock current user (employee who supervises a few people and has HR access), topics, ratings, weights (Self/Supervisor/Corp) and grade scale, in shared in-memory state.
- **Shared stage tracker** component shown at the top of every appraisal page, plus a **demo stage switcher** to jump the shared cycle stage for testing.
- **My Appraisal:** "your action now" card, Topic Review (Okay / Request change with mandatory reason), Self-Rating (1-5 per topic, mandatory comment on 1 or 5, progress, draft auto-save, submit locks), Result card (final score, grade, Self/Supervisor/Corp breakdown, per-topic scores, Accept / Raise concern), Dispute form (one round, select topics + reason), and Appraisal History.
- **Placeholders** for `/appraisal/team` and `/appraisal/admin` pages (filled by the next changes). `/appraisal` redirects to `/appraisal/me`.

## Capabilities

### New Capabilities
- `appraisal-navigation`: sidebar group, role-based submenu visibility, routes, shared stage tracker, demo stage switcher.
- `appraisal-employee`: My Appraisal behavior across all cycle stages.

### Modified Capabilities
<!-- None (no main specs exist yet) -->

## Impact

- **Files:** `src/lib/components/layout/Sidebar.svelte`; new `src/lib/data/appraisalMockData.ts`, `src/lib/stores/appraisal.svelte.ts`, `src/lib/components/appraisal/*`, `src/routes/appraisal/{+page.ts,me,team,admin}`. Replaces the placeholder `src/routes/appraisal/+page.svelte`.
- **Dependencies:** none. Front-end only, mock data, no persistence (state resets on reload).
- **Out of scope:** real auth/permissions, email/in-app notifications, date-based auto transitions (simulated by the switcher), Excel import/export, delegation and edge cases (resignation, transfer, mid-year join), configurable settings screen (defaults hard-coded).
