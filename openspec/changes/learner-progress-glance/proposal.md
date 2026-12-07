## Why

On the learner dashboard, "Progress by course" (five tall columns labelled with course codes) and "Assessment status" (a donut for two final tests, with legend rows of zeros) take a lot of space for little information, look dated next to the rest of the module, and hide course titles. Learners cannot tell at a glance where they stand, what to do next or what their tests look like.

## What Changes

- Replace the two chart cards in `learn/+page.svelte` with one "Learning at a glance" section: a stat strip, filter tabs and a list of course rows. Subtle, professional interaction level (no streak flames or repeated confetti).
- Stat strip: overall progress ring, courses done / assigned, final tests (passed, open), and a seven-day activity strip derived from the learning timeline. Numbers count up and the ring draws when the strip scrolls into view.
- Course rows: course title (code muted beside it), a ring or percentage, a segmented strip (one block per module for e-learning, per session for live training) where done blocks are solid, the current block pulses softly and upcoming blocks are hollow, plus a status line (next item and due date) and the final-test state (not taken, attempt dots, passed with a drawn check, not passed). Hovering a block names it; the whole row opens the course.
- Underline filter tabs (All, In progress, Done) with smooth row re-ordering.
- A single one-time check-draw when a course is at 100%; no looping decoration.
- All motion respects reduced motion; no new dependencies; uses the module's green palette in light and dark.
- `Columns` and `Donut` stay as shared components (still used by other L&D tabs); only this page stops using them.

## Capabilities

### New Capabilities
- `learner-progress-glance`: How the learner dashboard presents course progress, final-test status and recent activity, and its micro-interactions.

### Modified Capabilities

## Impact

- `src/routes/learning-development/learn/+page.svelte` (replace the two-chart block).
- New small components under `src/lib/components/learning-development/learn/` (stat strip, course row).
- Data from existing helpers: `learnerFigures`, `segments`, `timeline`, `attemptsLeft`, `finalPassed`, `dueOf`, `nextLesson`. No data or API changes.
