## 1. State

- [x] 1.1 Add HR actions (`approveTopicRequest`, `rejectTopicRequest`, `setCorpPercent`, `advanceStage`) and derived `adminProgress` / grade distribution to the store; verify `npm run check` passes.
- [x] 1.2 Seed at least two pending topic change requests for reports; verify they appear in `adminProgress`.

## 2. Appraisal Admin UI

- [x] 2.1 Admin page with HR-only access and tabs (Overview, Topic requests, Corp scores, Results, Settings) in the URL; verify a non-HR user sees no-access.
- [x] 2.2 Overview: KPIs, pending per supervisor with Send reminder (toast), grade distribution bars, stage control with confirmation; verify KPI math and that "Publish results" moves the cycle.
- [x] 2.3 Topic requests: Approve / Edit & Approve / Reject with required note; verify reject-without-note is blocked and the employee sees the edited topic.
- [x] 2.4 Corp scores: whole-percent inputs with inline validation, locked after publish; verify 120 is rejected.
- [x] 2.5 Results preview: read-only table and distribution; verify values match `finalScore`.
- [x] 2.6 Settings: read-only stages, weights, grade scale, comment rule; verify no edit controls.

## 3. Verification

- [x] 3.1 Run `npm run check` and verify 0 errors.
- [x] 3.2 Walk a full cycle as HR from Setup to Closed using only the admin stage control and verify each stage's employee/supervisor views update.
