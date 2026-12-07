## Why

The Appraisal Admin screens work but feel heavy: cards nest inside cards, the Dashboard shows empty "No results yet" boxes for most of the cycle and never says what HR should do next, the Setup step is one long page with **Launch cycle** at the bottom, and the wide vertical stepper squeezes the tables.

## What Changes

**Dashboard (monitor)**
- **Status strip** on top: cycle name, current stage, days left in the stage, and one button that opens the current step in Manage cycle.
- **Compact KPI row** (topics confirmed, self-ratings, supervisor ratings, open concerns).
- **Needs attention:** one merged list of pending topic change requests, people who are behind (grouped by supervisor with Send reminder) and open concerns, each item with its own action (Open / Remind / View).
- **Progress panel** beside it: a progress funnel (topics → self → supervisor) before Calculation, the grade distribution from Calculation onward. Never an empty box.
- **Results table** only from Calculation onward; hidden before.

**Manage cycle (work)**
- **Vertical stepper kept, narrower** (~200px) with compact rows.
- **Sticky action bar** at the top of the step panel: stage name, the step's completion button and a readiness checklist (what is done, what blocks), always visible.
- **Sub-tabs** where a step has more than one job: Setup → Assign topics (default), Templates, Cycle details; Calculation → Corp scores, Preview. Other steps have a single view.
- **One card per view**, no nested cards; the duplicate step title/badge is removed.
- Past steps show a short read-only summary; future steps show "Opens on …" (unchanged behavior).

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `appraisal-admin-layout`: Dashboard content and Manage cycle structure change as above (delta against the requirements from `appraisal-admin-setup-and-layout`).

## Impact

- **Files:** `src/routes/appraisal/admin/+page.svelte`, `src/lib/components/appraisal/admin/{AdminDashboard,ManageCycle,StepAction,PendingBySupervisor,KpiRow,TemplateManager,TopicAssignment,ResultsPreview,CorpScores,CycleSettings}.svelte`, new `StatusStrip`, `NeedsAttention`, `ProgressFunnel`, `StepBar` components; a few store derivations (`daysLeft`, `attentionItems`, `stepReadiness`).
- **No changes** to templates, assignment, scoring, or stage rules (store actions stay).
- **Depends on:** `appraisal-admin-setup-and-layout` (implemented, unarchived).
- **Out of scope:** editable dates/weights/grade scale, new features.
