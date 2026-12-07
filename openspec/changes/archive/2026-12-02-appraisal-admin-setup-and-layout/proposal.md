## Why

HR has no way to set topics for employees: topics are hard-coded in mock data and can only be changed through change requests. The admin screen also mixes monitoring and work: the stage tracker sits above the admin tabs, and Results is visible at every stage even when there is nothing to show.

## What Changes

- **Two admin workspaces:** Appraisal Admin gets two top tabs:
  - **Dashboard** (monitor, read-only): KPIs, pending by supervisor with Send reminder, grade distribution and the results table. Results and distribution appear from Calculation onward; before that an empty state.
  - **Manage cycle** (setup + work): a vertical stage stepper as navigation; each step shows only that stage's work and ends with the action that completes it (Launch cycle, Lock topics, Close self-rating, Start calculation, Publish results, Open dispute window, Close cycle). Past steps read-only; future steps show "Opens on …".
- **Stage tracker placement:** the shared horizontal tracker is removed from Appraisal Admin (the Manage cycle stepper replaces it); My Appraisal and Team Appraisals keep it.
- **Topic templates:** create, edit and delete templates (title, description, weight per topic; weights must total 100%).
- **Assign topics:** per employee pick a template, or bulk-assign by designation or department; adjust an individual employee's topics (marked "Customised"). Editing a template updates employees using it unless they are customised.
- **Launch gate:** Launch cycle is blocked until every employee has topics whose weights total 100%.
- **Topic lock:** templates and assignments are editable only during Setup; afterwards topics change only through the request queue.
- **Demo starts at Setup** with the seeded topics turned into two templates (Executive, HR Manager) and no assignments.
- **Fixed settings:** cycle dates, weights and grade scale stay read-only (shown in Setup as cycle details).
- **Replaces** the previous admin tabs (Overview, Topic requests, Corp scores, Results, Settings) and the stand-alone stage control card.

## Capabilities

### New Capabilities
- `appraisal-topic-setup`: templates, assignment, individual adjustment, launch gate, topic lock.
- `appraisal-admin-layout`: Dashboard / Manage cycle workspaces, stage-scoped work, results visibility.

### Modified Capabilities
<!-- appraisal-hr-admin requirements are superseded in layout only; queue, Corp and publish behaviors are unchanged and reused inside Manage cycle steps. -->

## Impact

- **Files:** `src/lib/data/appraisalMockData.ts` (templates, empty assignments, stage `setup`), `src/lib/stores/appraisal.svelte.ts` (template/assignment actions, launch gate), `src/routes/appraisal/+layout.svelte` (tracker not on admin), `src/routes/appraisal/admin/+page.svelte`, new/updated `src/lib/components/appraisal/admin/*`.
- **Behavior for employees:** unchanged, except the demo cycle now opens at Setup ("HR is preparing your topics").
- **Depends on:** `appraisal-admin`, `appraisal-team`, `appraisal-percentage-ratings`, `appraisal-shell-and-my-appraisal`.
- **Out of scope:** editable dates/weights/grade scale, eligibility rules, Excel import/export.
