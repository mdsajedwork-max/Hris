## 1. Model and seed

- [x] 1.1 Add `TopicTemplate`, `templateId` and `customised` to the data model; seed templates "Executive" and "HR Manager", empty employee topics, cycle stage `setup`, and remove the seeded topic requests; verify `npm run check` passes.
- [x] 1.2 Add `topicsValid()` and store actions (`saveTemplate`, `deleteTemplate`, `assignTemplate`, `bulkAssign`, `saveEmployeeTopics`) with Setup/HR guards, template propagation to non-customised employees, and derived `launchBlockers`; make the Demo stage switcher auto-assign templates by designation when jumping past Setup; verify via the UI tasks below.

## 2. Setup screens

- [x] 2.1 Template editor (list, create, edit, delete; weights total 100% with live total); verify saving at 90% is blocked.
- [x] 2.2 Assignment table with per-employee template select, bulk assign by designation/department, and individual edit modal (Customised badge); verify bulk-by-department and that editing a template updates Rakib but not a customised Nusrat.
- [x] 2.3 Launch gate listing employees without valid topics; verify Launch is disabled while Sadia has no topics.

## 3. Admin layout

- [x] 3.1 Hide the shared stage tracker on `/appraisal/admin`; add Dashboard / Manage cycle top tabs in the URL; verify the default is Dashboard with no tracker above it.
- [x] 3.2 Dashboard: KPIs, pending by supervisor, results + distribution only from Calculation ("No results yet" before); verify at Self-Rating vs Calculation.
- [x] 3.3 Manage cycle: vertical stepper, current step selected, stage → content mapping (reusing request queue, Corp scores, results preview), past read-only, future "Opens on …", completion action at the end of the current step; remove the old tabs and stage control card; verify Topic Review → "Lock topics" moves to Self-Rating.

## 4. Verification

- [x] 4.1 Run `npm run check` and verify 0 errors.
- [x] 4.2 From a fresh load at Setup: create/adjust topics, launch, walk every step to Closed via Manage cycle, and verify My Appraisal and Team reflect each stage.
