## 1. Model and scoring

- [x] 1.1 In `appraisalMockData.ts`, add `RATING_PRESETS`, rename `corpScore` to `corpPercent`, and convert seeded ratings and corp scores to percentages; verify `npm run check` passes.
- [x] 1.2 In `scoring.ts`, add `commentRequired(pct)` (≤ 40 or ≥ 90) and `toPoints(pct)` (÷ 20, 2 decimals); make `finalScore` weight percentages and return final % and points; verify 84% gives 4.20 and grade A.

## 2. UI

- [x] 2.1 Rework `RatingInput.svelte` into 5 presets + Custom with a whole-number 0-100 input and inline validation; verify picking a preset clears the custom input and 101 / 87.5 are rejected.
- [x] 2.2 Update `SelfRatingForm.svelte` to the new comment rule and % display; verify 100%, 40% and custom 35% block submission without a comment, and 41% / 89% do not.
- [x] 2.3 Update `ResultCard.svelte` (points headline + grade, % tiles and table, % in the dispute modal); verify at Result Published.

## 3. Verification

- [x] 3.1 Run `npm run check` and verify 0 errors.
- [x] 3.2 Walk Self-Rating → Result Published in the demo and verify draft persistence, the comment rule at 40/41/89/90, and the points result.
