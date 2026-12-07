## Context

The admin page has a Dashboard (`AdminDashboard`: `KpiRow`, `PendingBySupervisor`, `GradeDistribution`, `ResultsPreview` in a card) and Manage cycle (`ManageCycle`: 240px vertical stepper, stage panels, `StepAction` at the bottom). Blocks wrap each other in `Card`s. All data and rules already exist in the store. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** cleaner hierarchy, fewer boxes, action always in view, no empty placeholders.

**Non-Goals:** new features, rule changes, editable settings.

## Decisions

### Decision 1: One card per view
Blocks stop wrapping themselves in `Card`. Each sub-tab view renders exactly one `Card`; content components (`TemplateManager`, `TopicAssignment`, `CycleSettings`, `ResultsPreview`, `CorpScores`, `TopicRequestQueue`) get a `bare` prop (or lose their own Card) and the parent supplies the Card. `ResultsPreview` drops its info banner into the card subtitle.

### Decision 2: Store derivations for the new UI
- `daysLeft`: whole days from today to the current stage's end date, clamped at 0, shown as "N days left" (dates in the demo are 2026-27, so the strip also shows the end date).
- `attentionItems`: merged list `{kind: 'request'|'behind'|'concern', empId, label, action}` from `adminProgress` (requests, pendingBySupervisor items, open concerns); `behind` items are grouped by supervisor for the Remind action.
- `stepReadiness(stage)`: array of `{label, state: 'done'|'partial'|'blocked', detail}`; e.g. Setup → templates exist, topics assigned n/N, missing employees; Topic Review → pending requests n; Self-Rating → submitted n/N; Supervisor → rated n/N; Calculation → Corp scores entered n/N.

### Decision 3: Sticky action bar
`StepAction` becomes `StepBar` placed first in the step panel with `sticky top-[60px]` (below the app header, `--topbar-h: 60px`), `z-20`, surface background and bottom border, containing stage name/status, checklist chips, and the completion button (existing confirm modal kept). Replaces the bottom `StepAction`.

### Decision 4: Sub-tabs
A small `SubTabs` component (same tab style as the top tabs, `role=tablist`) with the sub-view in the URL (`&tab=`). Setup: `assign` (default), `templates`, `details`. Calculation: `corp` (default), `preview`. Changing step resets to the default sub-tab.

### Decision 5: Narrower stepper
Width 200px on `lg` (grid `200px 1fr`), row height 40px, one line of text ("Setup" + a small state dot/check) with the date as a `title` tooltip; the stepper card loses its padding wrapper and becomes a simple list.

### Decision 6: Dashboard composition
`StatusStrip` (cycle · stage · N days left · end date · button "Go to <stage>") → compact `KpiRow` (smaller `StatCard` usage or a single 4-cell strip with no icon tiles to reduce weight) → two columns: `NeedsAttention` | `ProgressPanel` (`ProgressFunnel` before Calculation, `GradeDistribution` from Calculation) → results table card only when `isAtOrAfter('calculation')`.

## Risks / Trade-offs

- [Sticky bar overlapping content on short screens] → height kept to one row (checklist chips wrap under on narrow widths); offset uses the header height token.
- [Prop churn across many components] → done mechanically (`bare` flag); no behavior change, verified by re-running the existing admin scenarios.
- [`daysLeft` shows 0 in the demo because dates are in the future/past relative to today] → show the end date always and hide the "N days left" text when it is not meaningful (stage end already passed).

## Implementation Notes

- The sticky action bar is a full-width row above the stepper and step content (not inside the right column). It always describes the current stage, even while viewing another step, and is hidden once the cycle is Closed.
- The stepper is no longer sticky, so it never collides with the bar.
