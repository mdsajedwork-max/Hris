## 1. Data and structure

- [x] 1.1 In `learn/+page.svelte`, remove the `Columns`/`Donut`/`viz.css` usage and the "Progress by course" / "Assessment status" block; add derived rows (course, pct, status, next item, due, segments, final-test state) and a filter state (All, In progress, Done)
- [x] 1.2 Derive the seven-day activity array from `timeline(...)` and `m.today`

## 2. Components

- [x] 2.1 Create `GlanceStats.svelte`: overall ring, done/assigned, final tests passed/open (hidden when none), seven-day activity dots; count-up and ring draw once on scroll into view
- [x] 2.2 Create `CourseRow.svelte`: title + code, percentage, segmented strip with block tooltips and pulsing current block, status/next/due line, final-test state (attempt dots, drawn check, not passed), hover "Resume" affordance, whole row opens the course
- [x] 2.3 Add underline filter tabs and keyed `animate:flip` row re-ordering

## 3. Polish

- [x] 3.1 Reduced-motion handling, keyboard operation and focus states; dark mode check; empty states (no courses, no final tests)
- [x] 3.2 One-time check-draw for courses at 100%

## 4. Verify

- [ ] 4.1 Run `npm run check` and ask the user to visually confirm the section and interactions
