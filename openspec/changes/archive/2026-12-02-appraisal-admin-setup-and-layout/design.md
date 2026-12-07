## Context

`appraisal-admin` built five tabs over the shared store and a stage control card; `+layout.svelte` renders `StageTracker` on every appraisal route. Topics live on `EmployeeAppraisal.topics`, seeded per employee. Reusable admin pieces: `TopicRequestQueue`, `CorpScores`, `ResultsPreview`, `GradeDistribution`, the KPI/pending blocks in `AdminOverview`, `CycleSettings`. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** HR can set up topics from scratch; admin IA split into monitor vs work; stage-scoped steps.

**Non-Goals:** editable dates/weights/grade scale, eligibility, Excel.

## Decisions

### Decision 1: Template model
`TopicTemplate { id, name, topics: Topic[] }` in `store.templates`. `EmployeeAppraisal` gains `templateId?: string` and `customised: boolean`. Assigning copies the template's topics (deep copy, new ids per employee not needed; ids stay template-local). Saving a template re-copies topics into assigned, non-customised employees.

### Decision 2: Validation helpers
`topicsValid(topics)` = at least one topic, each with a title, integer weights 0-100, total = 100. Used by the template editor, individual editor and the launch gate (`store.launchBlockers` derived list).

### Decision 3: Editing only in Setup
All template/assignment actions guard `cycle.stage === 'setup' && isHr`. After Setup, the same components render read-only.

### Decision 4: IA
`/appraisal/admin?view=dashboard|manage&step=<stageId>`. Dashboard composes existing KPI, pending, distribution and results blocks, gating results on `isAtOrAfter('calculation')`. Manage renders a vertical stepper (A28 circles, stage names, dates) on the left and a step panel on the right; the panel maps stage → content and appends the completion action (labels moved from `AdminOverview`). `+layout.svelte` skips `StageTracker` when the route is `/appraisal/admin`.

### Decision 5: Demo seed
Cycle starts at `setup`; the existing hard-coded topics become templates "Executive" and "HR Manager"; employee topics start empty, `templateId` undefined. Sadia's seeded change requests are removed (no topics yet); requests appear when employees raise them during Topic Review. Other seeded ratings remain for later-stage demos via the Demo switcher, which assigns templates automatically if jumping past Setup with unassigned employees (so later stages stay testable).

### Decision 6: Assignment UI
Table: employee, designation, department, template select, topic count, weight total, Customised badge, Edit. Above it a bulk bar: "Assign [template] to [designation|department] [value] → Apply". Individual edit opens a `Modal` with the topic editor.

## Risks / Trade-offs

- [Demo auto-assign when jumping stages is a demo-only shortcut] → only in `setStage` from the Demo control, not in HR's Launch action (which is gated).
- [Template edits overwrite non-customised employees] → stated in the editor ("Updates N employees").
