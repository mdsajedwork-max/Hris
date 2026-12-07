## Context

The L&D menu (`src/lib/data/learning-development/menu.ts`) sends every item to one placeholder, `routes/learning-development/[section]/+page.svelte`. Offboarding has a settled visual language:
- `PageHero` with the `DotRipple` corner and `StatTile` figures;
- `AmberPanel` with `AttentionItem` rows, joined to the content area through `-mt-12 ... rounded-b-xl lg:grid-cols-[320px_1fr]`;
- chip tabs (`bg-primary-soft text-primary` when active);
- a create page built from a hero `Card`, a `Stepper`, and a `SummaryPanel`.

Data lives in Svelte 5 rune classes persisted with `readJson`/`writeJson` (`self-exit/storage.ts`). There is no backend and no organization master in the code yet. Requirements are in `specs/ld-training-planning/spec.md`.

## Goals / Non-Goals

**Goals:**
- Match the offboarding look by reusing its components. Any new visual pieces stay minimal.
- One store that covers both kinds of training, so later sub-menus (assignment, schedule) can read the same catalogue.

**Non-Goals:**
- Reusing `DeskShell`. It is tied to exit cases (`month`, `ActionItem`, `base?case=`). We compose the same parts directly, as `exit-settings/+page.svelte` already does.
- Role gating and the offboarding `DevSimulator`, which is tied to exit roles.
- Real image upload, rich-text editing, and sending email.

## Decisions

1. **Routes.** Add the static folder `routes/learning-development/create-plan-training/` with `+page.svelte` (the desk, which also shows `?training=<id>` and `?view=settings`) and `create/+page.svelte` (create and edit; `?edit=<id>` pre-fills the form). SvelteKit prefers static routes over `[section]`, so the menu needs no change and the other sub-menus keep the placeholder. *Alternative:* a separate route for each view. Rejected because the offboarding desks also open records in place through a query string.

2. **Data model** in `data/learning-development/training/types.ts`. `Training` is a discriminated union on `kind: 'elearning' | 'ilt'`.
   - Shared fields: `id`, `code`, `title`, `categoryId`, `subCategoryId`, `mandatory`, `status`, `history[]`, `updatedBy`, `updatedAt`.
   - `ElearningCourse` adds the course fields, `flags`, `visibility: { mode, orgIds }`, `email`, and `assessment?`.
   - `IltTraining` adds the FR-6.1 fields and `sessions: { date, start, venue, facilitatorId }[]`.
   - `Category { id, name, active, subs: { id, name, active }[] }` and `Facilitator { ... }`.

   *Why a union:* the form branches at step 1, and the desk shows both kinds together. A union keeps one list and one status machine.

3. **Store.** `training/store.svelte.ts` holds the `TrainingStore` class with `$state` arrays and `load()`, `save()`, `create()`, `update()`, `setStatus()`, `duplicate()`, and CRUD for categories and facilitators. It uses one storage key, `ld-training-v1`, with seed fallback. Pure helpers sit next to it and need no store, so they are easy to check:
   - `validation.ts`: per-step error maps, the same idea as `hrValidation.ts`;
   - `lifecycle.ts`: the allowed transition table;
   - `attention.ts`: the "Needs attention" items;
   - `code.ts`: next `CRS-yyyy-nnn` / `ILT-yyyy-nnn` code.

4. **Organizations** come from a small constant list in `training/orgs.ts` (Akij business units). It stands in for the HRIS org master (FR-11.1) and gets replaced when that master exists.

5. **Form state.** `createTrainingForm(existing?)` in `training/form.svelte.ts` returns the draft, the current step, the errors, and `next`/`back`/`saveDraft`/`submit`. The form branches on `kind`. Steps are Basics, Details, Rules or Sessions, and Review. The session rows are resized when the session count changes, keeping rows already filled. This mirrors `createResignationForm`.

6. **Components** in `components/learning-development/`:
   - `TrainingCard`: the card language of `exit-cases/CaseCard`;
   - `TrainingView`: the in-place detail view, with status actions and history;
   - `StepBasics`, `StepDetails`, `StepRules`, `StepSessions`, `StepReview`, `TrainingSummary`;
   - `CategoriesTab`, `FacilitatorsTab`: modelled on `exit-settings` tabs, using `SettingRow` / `fieldClass`.

   The create page reuses the `Card` + `DotRipple` hero and `Stepper` from `exit-desk/create`. The `SubmitTransition` flood animation is skipped, and a plain confirmation is shown instead.

7. **Leave guard.** Use SvelteKit `beforeNavigate` with `confirm()` while the form is dirty. This is the native platform feature, so no modal is needed.

## Risks / Trade-offs

- [Local storage only, so data is per browser] → This is the same as offboarding today. The store's API is the seam a future backend replaces.
- [Static route shadows `[section]` for one slug] → Intended. Other slugs are unaffected.
- [The union type adds branching in the form and view] → The branching stays in the step components. The desk and store treat both kinds alike.
- [No role gating] → Acceptable for a mock. Add it when L&D roles join the dev simulator.

## Open Questions

- Lesson and content structure inside a course (video, PDF, SCORM). The FDD is silent, and it is deferred to a later change.
- The real organization list and code numbering format. Placeholders are used until the HRIS master and L&D confirm them.
