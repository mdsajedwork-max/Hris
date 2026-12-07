## Why

The Participants page wears the same shell as Overview, Invitations and Certificates (hero, "Needs attention" panel, tab chips), but its body does not. Opening a live training (`/learning-development/participants?training=t-6`) shows a bare title above a dense grid of solid-colour squares, an unlabelled upload box and no summary, while the Overview and training pages use fact tiles, titled sections, avatars, soft status pills and charts. The list view uses cards where the sibling pages use tables. The body should read as the same product.

## What Changes

- **Detail view (`?training=`)**: the header gets fact tiles (participants, sessions held, attendance rate, completed). Below it, titled sections with a muted subtitle each: **Attendance by session** (a column chart), **Attendance** (the grid) and **Bulk upload**.
- **Attendance grid**: each row leads with an initials avatar. Marks are soft pills that spell the word (Present, Late, Absent) instead of solid squares with a letter and a legend. "All present" is an outlined button in the session header. Upcoming sessions read "Upcoming" and their cells are visibly locked.
- **Bulk upload**: its own section heading, with the same outlined buttons as the rest of the app.
- **List view**: the card grid becomes a table like the Overview Courses tab: training, held-session progress bar (the existing dot-matrix fill), participants, held, marked, upcoming, completed. A row opens the training.
- **Hours report**: the person table gets avatars. Headings and subtitles follow the same section pattern.
- A small shared avatar component replaces the inline initials markup in the Enrolled roster and mini profile.
- Behavior is unchanged: marking cells, "All present", CSV upload, progress and certificate effects.

### Assumptions (recommended defaults, accepted by proceeding)
- The whole body is restyled (detail, list, hours); hero, amber panel and tab chips stay as they are.
- A single attendance rate for the training counts Present and Late over marked cells of held sessions, as the page hero already does.

### Non-goals
- Any change to attendance rules, storage, CSV format or the hero and amber panel.
- A mobile-specific grid layout beyond what the shared table pattern already gives.

## Capabilities

### New Capabilities
- `ld-participants-body`: how the Participants body looks and reads: detail header and tiles, section structure, avatar rows, soft attendance pills, the training table and the hours report sections.

### Modified Capabilities
_None in `openspec/specs/`._ The in-flight `ld-participants-attendance` change defines the behavior; this change only restyles it.

## Impact

- `src/routes/learning-development/participants/+page.svelte` (detail header, list table).
- `src/lib/components/learning-development/participants/` (`AttendanceGrid`, `UploadPanel`, `HoursReport`).
- `src/lib/data/learning-development/attendance/rules.ts`: one pure helper for the detail figures, covered by the training self-check.
- New `src/lib/components/learning-development/enrolled/Avatar.svelte`, reused by `RosterTable` and `MiniProfile`.
- Reuses `CellGrid`, `Columns`, `Button`, `viz.css`. No new dependencies.
