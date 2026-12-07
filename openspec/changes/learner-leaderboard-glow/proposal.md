## Why

The Leaderboard tab on the learner Achievements page is a plain bordered list of rows (rank, name, score). It is flat and says nothing about the learner's own position, so it is not motivating. The learner should see at a glance who is on top, where they stand, and how far the next rank is, with restrained, polished micro-interactions in the module's flat green style.

## What Changes

- Replace the plain list with a podium for the top three plus a ranked list below. With fewer than three learners the podium collapses to the list alone.
- Podium: avatar initials, name, score, flat gold/silver/bronze tints; columns rise in order 2nd, 1st, 3rd when the tab opens and scores count up once.
- List rows: rank, avatar initials, name with department, a thin score bar that fills on view, and the score.
- Hover on a row: slight lift, brighter bar, and a tooltip with department, completion date and the gap to the person above.
- "You" row: tinted; if the learner is outside the top 10, a pinned "You · #n" bar stays at the bottom of the list with the points needed for the next rank.
- Switching the course re-orders rows smoothly instead of swapping.
- A single one-time shimmer on the #1 avatar; no looping decoration. No rank-change arrows (the data has no history).
- All motion respects reduced motion; no new dependencies; no capsules or bordered boxes.

## Capabilities

### New Capabilities
- `learner-leaderboard`: How a course leaderboard presents ranks, the learner's own position and its micro-interactions.

### Modified Capabilities

## Impact

- `src/routes/learning-development/learn/achievements/+page.svelte` (leaderboard section replaced by the new component).
- New component under `src/lib/components/learning-development/learn/` (for example `Leaderboard.svelte`), using the existing `leaderboard()` data helper (`rank`, `employeeId`, `name`, `department`, `score`, `completedAt`).
- No data or API changes.
