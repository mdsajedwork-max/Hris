## Why

Creating a training today stops at the course itself. There is no way to say who teaches it or who must take it, so L&D still needs separate screens (the "Assign Training" and "Enrolment / Assignment" menus) to finish the job. The goal is one short, linear path from an idea to people enrolled, with as little UI as possible (FDD-02 §4.3 FR-3.1, FR-3.2; §4.6 FR-6.2).

## What Changes

- **BREAKING (UI)**: the Create training wizard becomes 4 linear steps: **Course → Trainer → People → Launch**. The current Basics, Details and Rules/Sessions steps merge into one **Course** page with plain sections. Session rows lose their per-row facilitator picker; they keep date, time and venue.
- **Trainer step**: one search box. It finds any employee in any department (internal trainer). An "Add outside trainer" link adds an external trainer with name, organization and email. One trainer per training; for instructor-led trainings that trainer covers every session.
- **People step**: one box that accepts everything:
  - a name or employee ID, which adds that person;
  - a department, employment type, designation or category, which adds the whole group;
  - pasted IDs or a dropped CSV file, which adds the people in bulk and reports any IDs it does not recognise.

  Each pick becomes a removable chip. A live count shows how many people are covered, and a list lets you untick individuals. There is one due date for everyone.
- **Launch step**: a single summary card, with "Save as draft" or "Publish & invite". Publishing fixes the participant list at that moment.
- The training view shows its trainer and participant count, and an **Add people** action that reopens only the People step.
- Settings: the **Facilitators** tab becomes **Trainers** and lists external trainers only. Internal trainers come from the employee master.
- Mock **employee master** (about 40 people across departments, types, designations and categories) until NEOS HRIS core is connected.
- The "Assign Training" and "Enrolment / Assignment" menu items are hidden, because this flow covers them.

### Non-goals
- Rules that keep updating (new hires are not auto-enrolled later).
- Per-session trainers in the UI, Excel (.xlsx) upload (CSV only, so no new dependency), sending real email, progress tracking, and the approval workflows (FR-3.3 to FR-3.6).

## Capabilities

### New Capabilities
- `ld-training-roadmap`: the linear Course → Trainer → People → Launch flow, trainer selection (internal or external), participant selection by person, group and bulk, launch, and adding people after launch.

### Modified Capabilities
_None in `openspec/specs/`._ This change supersedes two requirements of the in-flight change `ld-create-plan-training` (capability `ld-training-planning`): "Create training as a stepped form" (now 4 steps with one Course page) and "Facilitator directory" (now external trainers only, with no per-session facilitator). If that change is archived first, these become MODIFIED deltas.

## Impact

- `src/routes/learning-development/create-plan-training/create/+page.svelte` (wizard restructure)
- `src/lib/components/learning-development/form/*` (merge steps; new Trainer, People and Launch steps)
- `src/lib/data/learning-development/training/*` (types, draft, validation, store, seed, attention)
- New `src/lib/data/learning-development/employees.ts` (mock master)
- `src/lib/data/learning-development/menu.ts` (hide two items)
- No new dependencies. CSV is parsed by hand.
