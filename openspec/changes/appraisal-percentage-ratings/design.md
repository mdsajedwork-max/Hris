## Context

`appraisal-shell-and-my-appraisal` stores ratings as 1-5 numbers in `RatingSet.ratings`, uses `RatingInput` (5 segmented buttons), validates comments for 1/5 in `SelfRatingForm`, and `scoring.ts` averages points directly. Grade scale and history are in points. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** percent inputs everywhere a rating is entered; one comment rule; results in points.

**Non-Goals:** configurable presets or thresholds (hard-coded constants), changing the grade scale or weights.

## Decisions

### Decision 1: Store percentages, convert only at the end
`ratings` hold whole percentages; `corpScore` becomes `corpPercent`. `finalScore` computes weighted percentages, then `points = pct / 20` via `round2`. Grade lookup uses points. Alternative (store points, convert on input) loses custom precision and spreads conversion across the UI.

### Decision 2: Constants for presets and comment rule
`RATING_PRESETS = [{value:20,label:'Poor'}, ...]` and `commentRequired(pct) = pct <= 40 || pct >= 90` in `appraisalMockData.ts` / `scoring.ts`, reused by the Team change for supervisor ratings.

### Decision 3: RatingInput = presets + Custom
Six equal segments: five presets and "Custom". Selecting Custom reveals a number input (`min 0`, `max 100`, `step 1`, suffix `%`), following A10/A15. The control is "custom" when the stored value is not a preset value. Invalid input (empty, non-integer, out of range) does not write to the store and shows an inline error.

### Decision 4: Result display
Headline: points `x.xx / 5` + grade. Component tiles: average % and weight, with the contribution in points. Table cells: `%`. Dispute modal shows the supervisor rating in %.

## Risks / Trade-offs

- [Custom value equal to a preset (e.g. 60) shows as the preset] → acceptable; same stored value.
- [Assumptions: Corp in %, ÷20 conversion] → isolated in one constant/function; easy to change if confirmed differently.
