## Context

See proposal.md for the motivation. Current state:

- **Ticks:** `requestStore` (`requests/store.svelte.ts`) keeps `requisitions`, `items`, `week` and `picks: TypePick[]` under `ld-requests-v6`. `tree = $derived(pickTree(picks, trainingStore.categories, EMPLOYEES))` drives the Requests tab. `markPicksPlanned(ids, trainingId)` marks ticks planned, and `approveEnrol` adds a person to a training through `trainingStore.addPeople`.
- **Plan a training today:** `TypeView.svelte` links to `create?need=type:<typeId>`. The create page (`needFromType`) pre-fills folder and people and, on save, marks **every** open tick on the Type planned (`typeNeed.pickIds`), even people removed in the People step.
- **The form:** `TrainingForm(existing, add, kind, prefill)` accepts prefill `{ title, objective, people, place }`.
  - `form.people` is the resolved audience as a `$derived`. In add mode it holds only the newly added people.
  - `Training.participants` is `[]` until a training is published; publishing fixes it from the audience.
  - Validation rejects a past finish date (`validation.ts` `people()`).
  - The create page handles new, `?edit=` and `?add=` in one `finish()`.
- **Progress:** `progressStore.records: Record<string, Progress>`, keyed by `progressKey(trainingId, employeeId)`. `status === 'completed'` means done, and attendance feeds instructor-led progress.
- **The page:** the needs page reads `?tab=` once into `$state`, and tab clicks don't write the address. SvelteKit's shallow `replaceState` (as `create/+page.svelte` `show()` uses) changes the address bar but **not** `page.url`. `PageHero` takes a `stats` array.
- **Side panel:** `CourseListerTab.svelte` already has a fixed right panel (z-40, Escape when no dialog is open, fly transition) to copy.

## Goals / Non-Goals

**Goals:**
- One new concept (`PlanSlot`). Every figure is worked out by pure helpers that can be tested in `selfcheck.ts`.
- A tick is planned exactly while its person is in a slot's training, and it follows every save of that training.

**Non-Goals:**
- Budget, approval, a title per slot, ticks with a year or cycle, and drag-and-drop on the month strip.
- Cleaning up slots when a Type is deleted: they're kept, but ignored by every figure.

## Decisions

### D1: Data
```ts
// requests/types.ts
export interface PlanSlot { id: string; year: number; typeId: string; kind: TrainingKind; month: number /* 1-12 */; seats?: number /* ilt */; trainingId?: string }
export const DEFAULT_SEATS = 25;
```
- Stored in the same record as ticks: `Stored.slots?`. `ensure()` reads `d.slots ?? []`, `seed()` and `reset()` set `slots = []`, and `save()` includes `slots`.
- There's no key bump.

*Alternative:* a separate plan store. It's rejected because slots and ticks change together, and one record keeps them consistent.

### D2: Store actions, and who is "in" a training
- **One definition** (a pure helper in `needs.ts`): `trainingPeople(t)` is `t.participants` for published or archived trainings, otherwise `resolveAudience(t.audience.chips, t.audience.excluded)`.
- **`addSlots(year, typeId, kind, months, seats?)`, `updateSlot(id, { kind?, month?, seats? })` and `removeSlot(id)`.** Update and remove are refused while the slot has a `trainingId`.
- **`syncSlotTicks(trainingId, employeeIds)`:**
  - does nothing when no slot holds `trainingId`;
  - marks planned (`trainingId`, `plannedAt`) the open ticks on the slot's `typeId` of people in `new Set(employeeIds)`;
  - when the training has no participants yet (a draft, or pending and never published), also reopens the ticks carrying this `trainingId` whose person is no longer in `employeeIds`: status back to open, with `trainingId` and `plannedAt` removed.

  A launched training only gains people, so it never reopens ticks.
- **`linkSlot(slotId, trainingId, employeeIds)`:**
  - refuses when the slot is missing, already has a training, or the training is held by another slot;
  - otherwise sets `trainingId`, then calls `syncSlotTicks`.
- **`unlinkSlot(slotId)`** clears `trainingId`. If that training has no participants yet, it reopens the ticks carrying its `trainingId`; otherwise its people hold seats, and their ticks stay planned.
- **`approveEnrol`** calls `syncSlotTicks(trainingId, training.participants)` after `addPeople`.
- **`markPicksPlanned`** is removed in the same step that switches the create page to `need=slot:` (task 3.1), not before.

### D3: Pure planning helpers (`requests/needs.ts`)
- **`defaultYear(today)`** is next year from September onward, otherwise this year.
- **`spreadMonths(from, n)`** is `from + floor(i * (13 - from) / n)` for i in `0..n-1`. For example `(1,4)` gives `[1,4,7,10]` and `(3,2)` gives `[3,8]`. Months repeat when `n` is more than the months left.
- **`seatsFor(gap, n)`** is `gap > 0 ? ceil(gap / n) : DEFAULT_SEATS`.
- **`queue(typeId, yearSlots, picks)`** orders people:
  1. those placed in the year's linked trainings of the Type (planned picks on the Type whose `trainingId` is a linked slot's);
  2. then those with open ticks on the Type.

  Each group is ordered by tick `at`, then `employeeId`, and each person appears once.
- **`slotPeople(slot, yearSlots, picks)`** returns the open ticks on the Type in queue order: all of them for e-learning, the first `seats` for a batch.
- **`slotState(slot, today)`**:
  - `'created'` when the slot has a training;
  - `'behind'` when (slot year, month) is before (today's year, month);
  - otherwise `'planned'`.
- **`slotWindow(slot, today)`** first takes one (year, month): the slot's, unless it's before today's year and month, in which case today's. Then:
  - instructor-led runs from the 1st of that month to its last day;
  - e-learning runs from the 1st of that month to 31 Dec of that year;
  - in both cases the start is no earlier than today.
- **`planRows(year, slots, picks, categories, employees, trainings, records)`** returns one row per live Type that has open ticks or slots that year. Picks are indexed by `typeId`, and trainings and slots by `id`, once per call. Slots on Types missing from the live catalogue are ignored, as `pickTree` ignores ticks on them. Each row holds:
  - the Type, its path and its slots;
  - `askedIds`: the queue; `asked` is its size;
  - `placed`: per linked slot, the people on planned picks with its `trainingId`;
  - `capacity`: Infinity when the Type has an **e-learning slot without a training** that year; otherwise the seats of unlinked ILT slots plus everyone placed in linked slots of either kind;
  - `covered`: the smaller of asked and capacity, and `coveredIds`: the first `covered` of the queue;
  - `gap`, and `moreNeeded`: `ceil(gap / usual seats)`, where usual seats are the last ILT slot's seats or `DEFAULT_SEATS`;
  - `seats`, `created`, `behind`;
  - `enrolled`: distinct participants of published or archived linked trainings;
  - `completed`: those of them with a `'completed'` record in any linked training of the Type;
  - `otherYears`: other years with slots for the Type.

  The "Whole catalogue" view adds rows for every live Type with nothing asked or planned.
- **`planTotals(rows)`**:
  - trainings is the number of ILT slots, courses the number of e-learning slots (live Types only);
  - seats;
  - covered and asked are **unions** of `coveredIds` / `askedIds`;
  - created, behind, and `byMonth[12]` of `{ planned, created }`.
- **`plannedCount(typeId, slots, thisYear)`** counts the slots with year ≥ this year (for the Requests pill).
- **`planYearFor(typeId, slots, today)`** is the earliest year ≥ this year with an uncreated slot for the Type, else `defaultYear(today)` (for the Plan link).
- **`linkTarget(training, slots, year, today)`** picks where Link existing goes:
  - the first uncreated slot of the training's kind in `year`;
  - otherwise a new slot of that kind in `year`, in the month of the training's start (first session date for ILT, else `audience.startDate`) when that falls in `year`, else the default month (the current month this year, Jan for a later year).
- **`slotLinkable(slot, saved)`** is true when the slot exists, has no training, and `saved.typeId === slot.typeId && saved.kind === slot.kind`.

### D4: State and address on the needs page
- `+page.svelte` owns `tab`, `year` and `typeId` as `$state`, seeded from `page.url`. `year` falls back to `defaultYear(todayIso())`.
- One `$effect` follows `page.url` (real navigations only: the Requests Plan link, Back and Forward) and re-syncs `tab`. It re-syncs `year` and `typeId` only when the URL's `tab` is `plan`.
- Every read of the current tab, year or Type uses these `$state` values, never `page.url.searchParams`.
- **`mirror()`** builds the address from state: set `tab`; for the plan tab set `year`, and set `type` or delete it; otherwise delete `year` and `type`. It calls the shallow `replaceState(u, {})` from `$app/navigation`. Tab clicks, the year dropdown, opening a row and closing the panel change state, then call `mirror()`.
- The page computes `rows = $derived(planRows(year, requestStore.slots, requestStore.picks, trainingStore.categories, EMPLOYEES, trainingStore.trainings, progressStore.records))` once. It passes `year`, `typeId` (bindable) and `rows` to `PlanTab`, so the header, the tab count and the list share one source.
- The tab count is `planTotals(rows).trainings + .courses`.
- On the plan tab:
  - the hero `sub` reads "<year> plan: trainings, seats and timing, built from the requests";
  - `stats` become Trainings, Courses, Seats, "Covered <c> of <a> asked (<p>% of staff)" and "Created <x> of <n>";
  - the attention panel and reset stay hidden.
- `RequestsTab` `urlFor()` also deletes `year` and `type`, so stale values aren't carried into Requests navigation.

*Alternative:* a store-level `$derived`. It's rejected because the year is a view choice.

### D5: Plan tab UI (`needs/PlanTab.svelte`)
- **Toolbar** of dropdowns: year (bound), category, Show (Requested or planned, Planned, Not planned yet, Behind, Whole catalogue) and Sort (Biggest gap, Most asked, Name, Earliest month), plus a search box.
- **Month strip:** 12 cells showing created/planned, with a marker on passed months that have uncreated slots.
- **List:** rows in the lister/Requests row style. Each row shows:
  - the name, a Hidden tag and the path;
  - its slots ("4 live · 1 course") and its months;
  - "covers c" with "gap g · N more batches", or "N seats" when nobody asked;
  - "x of n created" and "also planned in <year>";
  - an asked pill.

  The list is paged at 25 with "Show 25 more". Clicking a row sets `typeId` and opens the panel.

### D6: Plan panel (`needs/PlanPanel.svelte`)
A fixed right side panel copied from the lister's (Escape closes it when no dialog is open). Closing it clears `typeId`.
- **Header:** a back/close button, the name, the path, "<year> plan", and "also planned in <year>" when relevant.
- **Figures:** Asked, Covers, Gap, "N more batches needed", Enrolled, Completed.
- **Add to plan** (admins): a kind dropdown, a how-many number, a from-month dropdown (default: the current month this year, Jan for a later year) and seats each for instructor-led (default `seatsFor(gap, n)`), with a live "Runs: Mar, Sep · covers 8 of 9" line and an Add button. While an unlinked e-learning slot exists, a note says the course already covers everyone, so batches only add seats.
- **Slots** in month order:
  - **Created:** the month, the kind, the seats or "open", and the linked training's code, title and status, linking to it, plus Unlink (admins).
  - **Uncreated:** a Behind tag when it applies, **Create training** (a link to `create?need=slot:<id>`), and click-to-edit (kind, month and seats, with Save and Cancel, and Remove kept apart).
- **Link an existing training:** a dropdown of this Type's trainings that no slot holds. Picking one runs `linkTarget`, adds the slot if needed, then `linkSlot(slot.id, t.id, trainingPeople(t))`.
- **Trainers** get the same panel with no action controls.

### D7: Create from a slot, and every later save (`create/+page.svelte`, `form.svelte.ts`)
- `need=slot:<id>` replaces `need=type:`. `needFromType`, `typeNeed` and the `markPicksPlanned` call go.
- `needFromSlot(id)` makes sure the stores are loaded (as `needFromType` did). It returns **null** for a missing or linked slot, and the page then opens as a plain new training. Otherwise it builds:
  - `kind`: the slot's kind, passed as the form's `kind` argument;
  - `title`: the Type name, with an empty objective;
  - `place`: the Type's folder;
  - `people`: "Requested: <Type>" with `slotPeople(...)`;
  - `window`: `slotWindow(slot, today)`.
- `TrainingForm` prefill gains `window?: { startDate, endDate }`, set into `draft.audience` inside the constructor so `dirty` stays false.
- **The intro** is a `$derived`:
  - while the form's Type and kind match the slot: "From the <year> plan: <Type>, <Month>. The <n> requesters you keep in People will be marked planned when you save." Here `n = form.people.filter(id => openIds.has(id)).length`, with `openIds` built once in `needFromSlot`;
  - otherwise: "Saved under another Type or kind, it won't be linked to the plan."
- **On every save in `finish()`:**
  - a new training from a slot where `slotLinkable(slot, saved)` holds runs `requestStore.linkSlot(slot.id, savedId, peopleIn)`;
  - any other save (new, edit or add mode, any status) runs `requestStore.syncSlotTicks(savedId, peopleIn)`.

  `peopleIn` is `trainingPeople(store.byId(savedId))`, never `form.people` in add mode.

### D8: Requests changes
- `TypeView`'s "Plan a training" becomes **Plan**, linking to `/learning-development/needs?tab=plan&year=<planYearFor>&type=<typeId>`.
- `TypeView` and the Type rows in `RequestsTab` show "N planned" from `plannedCount(typeId, slots, thisYear)`.

## Risks / Trade-offs

- [A tick has no year, so an open tick counts in every year its Type is planned] → The row and the panel show "also planned in <year>". Adding a cycle to ticks comes later.
- [Old-flow planned ticks (planned into a training with no slot) don't count as asked] → This is accepted. Linking that training to a slot brings them back in.
- [A slot's training is saved under a different Type or kind] → It isn't linked, and the derived intro says so before saving.
- [Unlinking a launched training leaves its ticks planned] → This is intended: its participants have a seat. Only a training with no participants yet reopens its ticks.
- [An archived training restored to draft keeps its participants] → It's treated as launched, because it has participants, so its ticks stay planned.
- [Local-storage size with 600 slots on top of the ticks] → Slots are small. The existing `ponytail:` storage note covers the limit.
- [Behind at the year boundary] → It's compared on (year, month), so a December slot in a past year is Behind and the current month never is.
