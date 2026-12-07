## Context

`achievements/+page.svelte` renders the Leaderboard tab from `leaderboard(m.data, courseId)`: a `<ol>` of rows (`#rank`, name, department, score), with "You" highlighted and a final pinned row when the learner is below 10. The Course dropdown now sits in the tabs row (`headerActions`). Row data: `rank`, `employeeId`, `name`, `department`, `score` (best final-test % or progress %), `completedAt`. There is no history, so no rank-change data.

## Goals / Non-Goals

**Goals:**
- A podium plus list that is quick to read, with the learner's place always visible.
- Subtle, one-time micro-interactions in the module's flat green style.

**Non-Goals:**
- Rank-change arrows, streaks, badges, sound or looping effects.
- Changes to ranking rules, the data helper, or the Points leaderboard in the Overview tab.
- New libraries.

## Decisions

### Decision 1: One `Leaderboard.svelte` component
Takes `rows`, `meId`, and the course id (to restart entrance animation on change). The page keeps the course picker and passes the rows. Lives with the other learner components.

### Decision 2: Podium layout
Three columns ordered 2nd, 1st, 3rd, heights 70% / 100% / 55% of a fixed max, flat tints (gold `amber-400`, silver `slate-300`, bronze `orange-400` at reduced saturation, with dark-mode variants). Each shows avatar initials in a circle, name, score. Columns rise via a CSS `scaleY`/height transition triggered once by an `IntersectionObserver`, staggered 2nd, 1st, 3rd (about 120ms apart). Scores count up with `Tween`.

### Decision 3: List rows
Rank, initials avatar (colour from a hash of the name), name plus muted department, a thin score bar (width = score%) that fills once, and the score. Hover: `translateY(-1px)` with a soft background and a tooltip (`title`-style popover) showing department, completion date and "N points behind #k". Keyed `{#each}` with `animate:flip` for course switching and `out:fade|local`.

### Decision 4: "You"
Your row/podium place gets the primary-soft tint and a "You" label. When outside the top 10, a pinned footer row (`sticky bottom-0`) shows "You · #n · score" plus the gap to the next rank up.

### Decision 5: One-time shimmer and reduced motion
A single CSS shimmer sweep on the #1 avatar after the podium has risen (run once via `animation-iteration-count: 1`). Under `prefers-reduced-motion`, all transitions/animations are disabled and Tween durations are 0.

## Risks / Trade-offs

- Few learners per course in demo data: the podium degrades to the list; small boards must not look broken.
- Podium heights are relative and not to scale with scores; the list bars show actual score.
- Tooltip contents rely on `completedAt` being present only for finished learners; omit when absent.
- Sticky "You" row must not cover list items; reserve bottom space.
