## Context

The flow builds on `ld-create-plan-training`. The existing pieces are:
- the `TrainingForm` class, which has 3 field steps plus review;
- the `TrainingDraft` flat draft, `validation.ts`, `trainingStore` (local storage key `ld-training-v1`), the `SubmitTransition` hero animation, and the desk with `TrainingView`.

There is no employee master. Offboarding's `exit-cases/roster.ts` has 6 people, which is too few to test group picks. Requirements are in `specs/ld-training-roadmap/spec.md`.

## Goals / Non-Goals

**Goals:**
- Fewest controls: one search box (Trainer), one add box (People), one card (Launch).
- Keep everything else that exists: the desk, lifecycle, history, animation and settings shell.

**Non-Goals:**
- Live rules, xlsx parsing, per-session trainers, real email.

## Decisions

1. **Steps.** `STEP_KEYS` becomes `['course', 'trainer', 'people']`, plus the Launch review. In `validation.ts`, the `course` step runs the existing `basics`, `details` and `plan` checks together. `trainer` and `people` get their own small validators. A draft still only needs valid basics.
   *Alternative:* keep 3 course steps and add 2. Rejected; the user chose 4 steps.

2. **Data model** (in `types.ts`):
   - `trainer?: { source: 'internal' | 'external'; id: string }`. It points to an employee ID or an external trainer ID. A reference rather than a copy, as FR-11.1 asks.
   - `audience: { chips: Chip[]; excluded: string[]; dueDate: string }`. This is kept on drafts, so editing re-opens the same picks.
   - `participants: string[]`: employee IDs, fixed at publish, and only added to afterwards.
   - `Session` loses `facilitatorId`.
   - `Chip = { kind: 'employee' | 'department' | 'employmentType' | 'designation' | 'category' | 'bulk'; value: string; ids?: string[]; label: string }`. Bulk chips carry their resolved `ids`.

3. **Storage.** The storage key moves to `ld-training-v2`. Old v1 data is ignored and the seed reloads. That is acceptable for mock data and avoids writing migration code.

4. **Employee master.** `data/learning-development/employees.ts` holds about 40 people built from small name lists:
   - departments: Sales, Factory, Finance, HR, IT, L&D;
   - employment types and categories as listed in the spec;
   - designations: Executive, Senior Executive, Manager, Officer, Operator.

   It provides `resolveAudience(chips, excluded, employees)` as a pure function (union, dedupe, minus excluded), plus `parseIds(text)`, which splits on commas, semicolons, whitespace and new lines and returns `{ found, unknown }`.

5. **Add box.** One new component, `AddBox.svelte`: a text input and a suggestion list, showing at most 8 suggestions grouped by kind (keyboard: arrow keys and Enter). It accepts input four ways:
   - typing matches suggestions;
   - `onpaste` with 2 or more ID-looking tokens becomes a bulk chip;
   - dropping a `.csv` file is read with `file.text()` and becomes a bulk chip;
   - a small "Upload CSV" link opens a hidden `<input type="file" accept=".csv">`, for keyboard and touch users.

   *Alternative:* separate tabs per pick type. Rejected as more UI.

6. **Trainer search** reuses the same suggestion pattern, limited to employees and active external trainers. "Add outside trainer" opens 3 inline fields and saves through `trainingStore.saveFacilitator`, keeping the existing type renamed in the UI only.

7. **Add people after launch.** The training view links to `create?add=<id>`. The page opens a form whose step list is only People and Launch. Saving merges the new IDs into `participants` and appends "Added N people" to the history. The wizard route is reused, so no new page is needed.

8. **Attention panel.** The "no facilitator in 14 days" item is replaced by "Mandatory training published with no people", which can occur after people are unticked when adding more. Pending and incomplete-draft items stay.

9. **Menu.** Filter out `assign-training` and `enrolment` in `menu.ts`. The other placeholder slugs stay.

## Risks / Trade-offs

- [Reset of saved mock data on the v2 key] → Mock only. It is stated in the proposal.
- [CSV only, no xlsx] → Users save Excel as CSV. Add xlsx when a parser dependency is approved.
- [One trainer for all sessions] → Matches "as simple as possible". The data could later hold a per-session override.
- [Overlaps the in-flight `ld-create-plan-training` spec] → Archive that change first, or note the supersession at archive time (see the proposal).
