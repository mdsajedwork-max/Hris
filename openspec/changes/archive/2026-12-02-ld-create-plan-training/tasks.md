## 1. Data layer

- [x] 1.1 Add `data/learning-development/training/types.ts` (the `Training` union, `Category`, `Facilitator`, `HistoryEntry`) and `orgs.ts`. Verify `npm run check` passes.
- [x] 1.2 Add `seed.ts` with 3 categories (each with sub-categories), 4 facilitators (internal and external, one inactive), and about 8 trainings covering both kinds and every status, including one Pending, one incomplete Draft, and one ILT session within 14 days that has no facilitator. Verify the types compile.
- [x] 1.3 Add pure helpers: `code.ts` (next unique code), `lifecycle.ts` (allowed transitions), `validation.ts` (per-step errors for both kinds, including the conditional assessment rules), and `attention.ts`. Add one assert-based `demo()` self-check that covers transitions, a duplicate code, the pass-mark range, and session-row resize. Verify that it runs clean.
- [x] 1.4 Add `store.svelte.ts`: rune class, `ld-training-v1` storage key, seed fallback on missing or corrupt data, CRUD and status changes that append history, and category/facilitator deletes guarded while in use. Verify with `npm run check`.
- [x] 1.5 Add `form.svelte.ts` (`createTrainingForm(existing?)`): steps, `next`/`back` gated by validation, session-row resize keeping filled rows, `saveDraft`/`submit`, and a dirty flag. Verify with `npm run check`.

## 2. Training Desk

- [x] 2.1 Create `routes/learning-development/create-plan-training/+page.svelte` with `PageHero` (Total, Published, Draft, Pending, Upcoming sessions), the joined `AmberPanel` with attention items, status chips, search, category/kind filters, a "Create training" button, and a "Settings" link. Verify the route replaces the placeholder and other L&D slugs still show it.
- [x] 2.2 Add `TrainingCard.svelte` in the `CaseCard` style (title, code, kind, category, status `Badge`, duration, mandatory flag) and an empty state. Verify that filters and search narrow the grid.
- [x] 2.3 Add `TrainingView.svelte` opened by `?training=<id>`: all fields, assessment rules or session plan with total hours, history list, allowed status actions only, Edit (to `create?edit=<id>`), Duplicate, and Back. Show "Training not found" for an unknown id. Verify each transition updates the badge and history.

## 3. Create / edit form

- [x] 3.1 Create `create/+page.svelte` with the hero `Card` + `DotRipple`, a back link, `Stepper`, Next/Back, and a `TrainingSummary` side panel, styled like `exit-desk/create`. Pre-fill from `?edit=<id>`. Add a `beforeNavigate` confirm while dirty. Verify with `npm run check`.
- [x] 3.2 Add `StepBasics` (kind picker, title, code, category and dependent sub-category, mandatory/optional) and `StepDetails` (the e-learning course fields, flags, visibility with org multi-select and email template; or the ILT fields). Verify that inline errors block Next.
- [x] 3.3 Add `StepRules` (assessment fields, shown only when an assessment flag is on) and `StepSessions` (N rows with date, time, venue, and active-only facilitator select; inactive facilitators already chosen are labelled). Verify that rules hide when the flags are off and that rows follow the count.
- [x] 3.4 Add `StepReview` with Save as draft / Submit for review and a confirmation linking to `?training=<id>`. Submit requires every session to have a date and a facilitator. Verify that both outcomes appear on the desk with the right status.

## 4. Settings

- [x] 4.1 Add `CategoriesTab.svelte`: add/rename/activate/delete for categories and sub-categories, blocking case-insensitive duplicates and in-use deletes (with a count message). Inactive categories are hidden from the form. Verify with `npm run check`.
- [x] 4.2 Add `FacilitatorsTab.svelte`: add/edit/activate facilitators with email validation and in-use delete blocked. Show both tabs at `?view=settings` with the offboarding chip tabs. Verify with `npm run check`.

## 5. Wrap-up

- [x] 5.1 Run `npm run check` with zero errors, then ask the user to test the desk, create/edit, status flow, settings, and that data survives a reload.
