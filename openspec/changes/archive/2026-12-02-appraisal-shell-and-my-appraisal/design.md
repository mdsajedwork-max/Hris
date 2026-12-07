## Context

The app is SvelteKit with Svelte 5 runes and Tailwind. Offboarding keeps its mock data in `src/lib/data/offboardingMockData.ts` and state in page-level `$state`. Appraisal differs: three routes (`me`, `team`, `admin`) must share one cycle and see each other's changes (e.g. a self-rating submitted in My Appraisal appears in Team). There is no auth. The sidebar uses an `openGroups` accordion and `isXActive` derived flags; Self Service contains an empty "My Performance" group. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** shared appraisal state usable by all three areas; complete employee flow; a domain model the Team and Admin changes can extend without reshaping.

**Non-Goals:** persistence, real roles, notifications, date-driven transitions, settings UI.

## Decisions

### Decision 1: Shared rune store module
`src/lib/stores/appraisal.svelte.ts` exports a single `$state` object (cycle, employees, appraisals by employee id, current user id) and action functions (`setStage`, `confirmTopics`, `requestTopicChange`, `saveSelfDraft`, `submitSelf`, `acceptResult`, `raiseDispute`). Matches the existing `theme.svelte.ts` pattern. Alternative: page-level state (as in Offboarding) cannot be shared across routes; a context in `+layout.svelte` works but adds indirection for no gain in an SPA mock.

### Decision 2: Domain model
- `AppraisalCycle { id, name, period, stage: StageId, stages: {id, name, owner, start, end}[], weights: {self, supervisor, corp}, gradeScale: {min, max, grade, label}[] }`
- `Employee { id, name, code, designation, department, supervisorId, roles: ('hr')[] }`
- `EmployeeAppraisal { employeeId, topics: Topic[], topicReview: {status, requests}, self: {ratings, comments, submitted}, supervisor: {ratings, comments, remark, submitted}, corpScore?, result?: {accepted}, dispute?: {topicIds, reason, status} }`
- `Topic { id, title, description, weight }`

Supervisor/corp fields are included now (seeded with mock values) so Result works in this change and Team/Admin only add actions. Roles derive from data: supervisor = anyone with reports; HR = `roles` includes `hr`.

### Decision 3: Scoring as pure functions
`src/lib/appraisal/scoring.ts`: `weightedAvg(ratings, topics)`, `finalScore(appraisal, weights)`, `gradeFor(score, scale)`. Pure and reusable by Admin's preview. Weights default to Self 20 / Supervisor 50 / Corp 30; grade scale per the plan (4.50-5.00 A+ Outstanding, 4.00-4.49 A, 3.50-3.99 B+, 3.00-3.49 B, 2.00-2.99 C, below 2.00 D).

### Decision 4: Stage-driven views
My Appraisal renders sections by comparing `cycle.stage` with the stage order: editable during its stage, read-only after, hidden before. The demo switcher is a labeled select in the tracker area ("Demo: stage"), writing `setStage`.

### Decision 5: Sidebar
Replace the Appraisal link with a group following the Self Service accordion markup (`openGroups.appraisal`, `isAppraisalActive`). Submenu visibility uses the store's derived `isSupervisor` / `isHr`. Delete the `performance` group, its `openGroups` key and `isPerformanceActive`.

### Decision 6: Routing
`src/routes/appraisal/+page.ts` redirects (307) to `/appraisal/me`. A shared `src/routes/appraisal/+layout.svelte` renders the header, stage tracker and demo switcher once for all three pages.

## Risks / Trade-offs

- [State resets on reload] → acceptable for a mock; documented in the demo switcher tooltip.
- [Demo switcher could ship to users] → visually labeled "Demo" and isolated in one component, easy to remove once real data exists.
- [Model may need changes for Team/Admin] → supervisor/corp/dispute fields included up front to limit churn.

## Implementation Notes

- The demo panel also has a **View as** user switcher, so role-based submenu visibility (and later the Team/Admin views) can be tested without editing mock data.
- A missing score component (e.g. self-rating not submitted by the deadline) is dropped and its weight redistributed proportionally; the result card shows the effective weights.
- Breadcrumb labels were added for `/appraisal/me|team|admin`.
- Scores are rounded with exponent notation to avoid float artefacts (4.105 → 4.11).
