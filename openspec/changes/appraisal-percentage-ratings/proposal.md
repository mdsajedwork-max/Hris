## Why

Topic ratings should be given as percentages rather than 1-5 points, with quick presets and a custom value, while the final appraisal result stays in points so it keeps mapping to the existing grade scale and history.

## What Changes

- **Ratings in percent:** self and supervisor topic ratings become whole percentages (0-100).
- **Presets + custom:** five presets — 20% Poor, 40% Fair, 60% Good, 80% Very Good, 100% Excellent — plus a Custom option with a whole-number input (0-100).
- **Comment rule:** a comment is mandatory when a rating is **≤ 40%** or **≥ 90%** (preset or custom); optional for 41-89%. Replaces the old "1 or 5" rule.
- **Corp score in percent** (assumption, recommended in exploration): HR enters the Corp score as a percentage.
- **Final result in points:** Final % = Self avg % × Self weight + Supervisor avg % × Supervisor weight + Corp % × Corp weight; **Final points = Final % ÷ 20** (assumption: 100% = 5.00). Grade scale and history stay in points.
- **Result card:** headline shows points and grade; breakdown and per-topic table show percentages.
- Mock data converted to percentages.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `appraisal-employee`: self-rating scale, comment rule and result display change (delta against the requirements introduced by `appraisal-shell-and-my-appraisal`).

## Impact

- **Files:** `src/lib/data/appraisalMockData.ts`, `src/lib/appraisal/scoring.ts`, `src/lib/stores/appraisal.svelte.ts`, `src/lib/components/appraisal/{RatingInput,SelfRatingForm,ResultCard}.svelte`, and the dispute modal's rating display.
- **Depends on:** `appraisal-shell-and-my-appraisal` (implemented, not yet archived). Archive that change first so this delta applies to its specs.
- **Downstream:** the upcoming Team change uses the same percent control for supervisor ratings; its gap highlight becomes ≥ 20 percentage points.
- **Dependencies:** none.
