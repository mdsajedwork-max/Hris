## 1. Domain and state

- [x] 1.1 Create `src/lib/data/appraisalMockData.ts` with types (cycle, stages, employee, topic, employee appraisal), one 2026 cycle, a current user who has 3 direct reports and the HR role, 6-8 topics, seeded supervisor/corp scores and 2 past closed cycles; verify `npm run check` passes.
- [x] 1.2 Create `src/lib/appraisal/scoring.ts` (`weightedAvg`, `finalScore`, `gradeFor`); verify with a sample appraisal that 4.2 maps to grade "A".
- [x] 1.3 Create `src/lib/stores/appraisal.svelte.ts` with shared state, derived `currentUser` / `isSupervisor` / `isHr`, and actions (`setStage`, `confirmTopics`, `requestTopicChange`, `saveSelfDraft`, `submitSelf`, `acceptResult`, `raiseDispute`); verify `npm run check` passes.

## 2. Navigation shell

- [x] 2.1 In `Sidebar.svelte`, replace the Appraisal link with an expandable group (My Appraisal, Team Appraisals, Appraisal Admin) with role-based visibility, active highlight, auto-expand, search and collapsed support; verify all three show for the mock user and only My Appraisal shows when the user's reports and HR role are removed.
- [x] 2.2 Remove the "My Performance" group, its `openGroups` key and `isPerformanceActive`; verify Self Service no longer lists it.
- [x] 2.3 Add `src/routes/appraisal/+page.ts` redirect to `/appraisal/me`, delete the old placeholder page, and add placeholder `team` and `admin` pages; verify `/appraisal` lands on `/appraisal/me`.
- [x] 2.4 Build `StageTracker.svelte` and the demo stage switcher in `src/routes/appraisal/+layout.svelte`; verify switching to each of the 8 stages updates the tracker.

## 3. My Appraisal

- [x] 3.1 Action card reflecting stage and progress; verify the Self-Rating pending and submitted scenarios.
- [x] 3.2 Topic Review (Okay / Request Change with required reason, Confirm All / Submit Requests, read-only after stage); verify submit is blocked without a reason.
- [x] 3.3 Self-Rating form (1-5 with labels, mandatory comment on 1 or 5, progress, draft kept across navigation, confirm and lock); verify the extreme-rating block and draft scenarios.
- [x] 3.4 Result card (score, grade, contributions, per-topic scores, supervisor comments; hidden before Result Published); verify at Calculation vs Result Published.
- [x] 3.5 Accept / Raise Concern with dispute form (Dispute Window only, one round, topics + reason, status shown); verify the one-round scenario.
- [x] 3.6 Appraisal History list; verify the 2 seeded cycles appear with score and grade.

## 4. Verification

- [x] 4.1 Run `npm run check` and verify 0 errors.
- [x] 4.2 Walk the demo switcher through all 8 stages on `/appraisal/me` and verify each stage shows the correct action and no dead ends.
