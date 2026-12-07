## Context

`learn/+page.svelte` renders, inside `DeskShell`, a Continue Learning card, Your trainings cells, then a two-column block: `Columns` (progress by course code, `m.mine` mapped to `{label: code, value: pct}`) and `Donut` (final tests over `withFinal`), then the timeline. Existing helpers give everything needed: `learnerFigures(mine, certs, actions)` (assigned, ongoing, completed, overallPct, passed, failed), `segments(t, p)` (per module for e-learning, per session for live training: done / current / todo), `timeline(...)` events with dates, `attemptsLeft`, `finalPassed`, `dueOf`, `nextLesson`. `Columns`/`Donut` are shared with other L&D tabs, so they stay.

## Goals / Non-Goals

**Goals:**
- A compact, modern, subtly interactive section replacing both charts.
- Titles visible, status and next step obvious, final-test state per course.

**Non-Goals:**
- Streaks, badges, repeated confetti or sound (the "more playful" level was declined).
- Changing data helpers, other L&D tabs or the shared chart components.
- New libraries.

## Decisions

### Decision 1: Stat strip + filter tabs + course rows
A `ProgressGlance` section made of `GlanceStats.svelte` (strip) and `CourseRow.svelte` (row), placed under the trainings block. Rows are borderless with hairline dividers, matching the module's flat style; underline tabs match the directory-tab pattern.

### Decision 2: Segments instead of a flat bar
Reuse `segments(t, p)` for the row strip. Blocks are small rounded rectangles; `done` solid green, `current` solid-tint with a slow opacity pulse (CSS keyframe), `todo` hollow. Each block carries a `title`/tooltip with its module or session name (from `t.content.modules[i].title` or session index). Segments are not lessons because the helper works per module.

### Decision 3: Built-in motion only
Count-up and ring draw use Svelte's `tweened` (or a small CSS counter) triggered once by an `IntersectionObserver` on the strip; row hover reveals a "Resume →" affordance with CSS transitions; filter re-ordering uses Svelte `animate:flip` on a keyed `{#each}`; the 100% check draws via an SVG `stroke-dashoffset` transition once on mount. All wrapped to skip under `prefers-reduced-motion`.

### Decision 4: Seven-day activity from the timeline
Derive the last seven calendar days from `timeline(m.mine, m.certs, 200)` event dates (`at`); a day is filled if any event falls on it. Hover shows the first event title. Uses `m.today` as the anchor, not the real clock.

### Decision 5: Final-test state per row
Show only for `withFinal` e-learning courses: not taken (attempt dots from `attemptsLeft(...,'final')` against max), passed (check), not passed yet. Strip tile shows passed and open counts; when `withFinal` is empty, hide the tile.

## Risks / Trade-offs

- Ring and count-up animation add some script; kept to one observer and one tween per number.
- Segment tooltips rely on module titles being present; fall back to "Module n"/"Session n".
- Removing the charts here loses the cross-course comparison visual; the sorted rows with strips replace it, and the Overview tabs keep the charts.
- Activity strip depends on timeline coverage (lessons only logged when `p.live`), so a quiet week may look empty even if progress changed; acceptable and labelled "learning activity".
