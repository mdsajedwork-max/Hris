## Why

Team Appraisals is still a placeholder. Supervisors need to see where each direct report stands, rate them next to their self-rating, and respond to concerns, so the cycle can move from Self-Rating to Result.

## What Changes

- **Team list** (`/appraisal/team`): one row per direct report with a status chip (Topics pending, Pending self-rating, Ready to rate, Rated, Concern raised) and the relevant action.
- **Side-by-side rating screen:** per topic, the employee's rating and comment next to the supervisor's rating (same percentage presets + Custom control and the same comment rule: ≤ 40% or ≥ 90% needs a comment). A gap of **20 percentage points or more** is highlighted with a prompt to explain (assumption: highlight only, not blocking). Overall remark, confirm, lock.
- **Rating gate:** a supervisor can rate once the employee submitted, or once the self-rating deadline passed (shown as "Self-rating not submitted"). Rating is possible during Supervisor Rating only.
- **Concern resolution** (Dispute Window): the supervisor sees disputed topics next to the original ratings and, per topic, either updates their own rating (mandatory reason) or keeps it (mandatory explanation). The score recalculates; the employee sees old vs new score.
- **Team results:** from Result Published, score and grade per report (read-only).
- **Placeholder removed** for Team; the placeholder stays for Admin until `appraisal-admin`.

## Capabilities

### New Capabilities
- `appraisal-supervisor`: team list, supervisor rating, concern resolution and team results.

### Modified Capabilities
<!-- None. The employee result card gains an "old vs new score" line, specified here as supervisor-driven behavior. -->

## Impact

- **Files:** `src/lib/stores/appraisal.svelte.ts` (supervisor actions, previous-score snapshot on dispute), `src/lib/data/appraisalMockData.ts` (dispute resolution fields), new `src/lib/components/appraisal/team/*`, `src/routes/appraisal/team/+page.svelte`, `ResultCard.svelte` (old vs new score).
- **Depends on:** `appraisal-shell-and-my-appraisal`, `appraisal-percentage-ratings`.
- **Out of scope:** delegation / reassignment, HR escalation, notifications.
