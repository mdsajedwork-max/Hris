## Why

Someone editing a training (`/learning-development/create-plan-training/create?edit=<id>`) can see only "N enrolled" in the side panel. To see who is enrolled and how they are doing, they have to leave for the Overview's course page or the training view's collapsed, name-only list. People and their progress belong next to the training they are editing.

## What Changes

- The edit page of an existing training gets two views: **Edit** (today's four-step form, unchanged and still the default) and **Enrolled** (`?view=enrolled`).
- **Enrolled** view, for a launched training (published or archived):
  - figures: enrolled, completed, average progress, average best score, overdue;
  - basic analytics: a status ring (completed / in progress / not started), average progress per department, and, where the training has a final assessment, pass rate and a score distribution; for a live training, attendance per session;
  - a roster: person, status, progress bar, sessions or attempts, started, completed, best score, overdue;
  - clicking a person opens a **mini profile**: who they are (name, ID, department, designation, employment type, category), how they are doing in this training (progress, dates, due date, attempts and scores, feedback rating, attendance per session) and how they do across all of L&D (trainings enrolled, completed, average progress, average best score, overdue, the other trainings listed).
- Draft or pending trainings have nobody enrolled yet. The Enrolled view lists the **people picked in the People step** as "invited at launch" (live with the unsaved picks), with the same mini profile minus progress, and the analytics say they appear after publishing.
- The roster table is pulled out of the Overview's course page into a shared component, so both pages show the same table.
- Read-only: no new data is stored, no seed changes.

### Assumptions (recommended defaults, accepted by proceeding)
- "Performance" means assessment scores and, for live trainings, attendance.
- Same visibility as the edit page (L&D Admin and Trainer).
- The employee master has no photo, email, manager or join date, so the mini profile shows an initials avatar and only the fields it has.

### Non-goals
- Editing progress, marking attendance or granting attempts from this view (the Participants and Overview pages keep those).
- New employee fields, or cross-training performance ratings beyond the figures above.
- Changing the Overview or the training view page, other than the shared roster component.

## Capabilities

### New Capabilities
- `ld-enrolled-progress`: the Enrolled view on a training's edit page: figures, basic analytics, roster, mini profile, and the draft "invited at launch" state.

### Modified Capabilities
_None in `openspec/specs/`._ The Overview course page keeps its behavior; only its roster table markup moves into a shared component.

## Impact

- `src/routes/learning-development/create-plan-training/create/+page.svelte`: the view switch.
- New `src/lib/components/learning-development/enrolled/` (panel, mini profile, shared roster table); `overview/CourseAnalytics.svelte` uses the shared roster.
- `src/lib/data/learning-development/progress/metrics.ts`: two pure helpers (`enrolledFigures`, `personProfile`), covered by the module's self-check pattern.
- Reuses `courseAnalytics`, `peopleRows`, `Donut`, `Columns`, `Modal`, `attendanceStore`, `progressStore`. No new dependencies.
