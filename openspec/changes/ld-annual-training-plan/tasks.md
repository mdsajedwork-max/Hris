## 1. Plan data

- [x] 1.1 Add `PlanSlot` and `DEFAULT_SEATS` to `requests/types.ts`, and `trainingPeople` to `requests/needs.ts`. In `requests/store.svelte.ts`:
  - save and load `slots` (missing means `[]`; `seed` and `reset` clear them);
  - add `addSlots`, `updateSlot`, `removeSlot`, `syncSlotTicks`, `linkSlot` and `unlinkSlot` (design D1, D2);
  - make `approveEnrol` call `syncSlotTicks`;
  - keep `markPicksPlanned` for now; the create page still uses it until 3.1.

  Verify with self-check asserts, run inside the local-storage stub:
  - Update and remove are refused on a linked slot.
  - `linkSlot` plans only the listed people's open ticks on the slot's Type. It refuses a missing slot, a linked slot, and a training another slot holds, leaving every slot and pick unchanged.
  - `syncSlotTicks` plans people put in, reopens people taken out of a training with no participants, never reopens for a published one, and does nothing for a training no slot holds.
  - `unlinkSlot` reopens ticks for a draft and for a pending training with no participants, and keeps them planned for a published training and for an archived training restored to draft.
  - Linking a draft plans its audience's ticks (`trainingPeople`).

  `npm run check` passes.
- [x] 1.2 Add `defaultYear`, `spreadMonths`, `seatsFor`, `queue`, `slotPeople`, `slotState`, `slotWindow`, `planRows`, `planTotals`, `plannedCount`, `planYearFor`, `linkTarget` and `slotLinkable` to `requests/needs.ts` (design D3). Verify with self-check asserts:
  - `spreadMonths(1,4)` is `[1,4,7,10]` and `spreadMonths(3,2)` is `[3,8]`.
  - `seatsFor` rounds up, with 25 when there's no gap.
  - An open course covers everyone.
  - A linked course with 10 of 40 asked placed gives covered 10, gap 30, with its 30 open ticks not in `coveredIds`; adding an unlinked e-learning slot brings covered back to 40.
  - Seats cap ILT coverage, and a linked slot counts the people placed in it, not its seats.
  - Queue order puts placed people first, then tick date, then employee ID.
  - `slotPeople` gives the next people after a linked slot.
  - Behind never includes the current month, and a past December counts as Behind.
  - `slotWindow` with today = 2026-10-19: a 2025-12 e-learning slot gives 2026-10-19 to 2026-12-31; a 2025-03 ILT slot gives 2026-10-19 to 2026-10-31; a 2027-03 ILT slot gives 2027-03-01 to 2027-03-31. `validateStep(..., 'people')` gives no date error for each.
  - A person in two batches counts once, and year totals are unions.
  - A slot on a missing Type appears in no row or total.
  - The "Whole catalogue" rows and `otherYears` are correct.
  - `defaultYear` gives next year from September.
  - In October, `plannedCount` counts a this-year November slot and `planYearFor` returns this year.
  - `linkTarget` picks the first matching uncreated slot, otherwise the training's start month in the plan year, otherwise the default month (including a training with no dates).
  - `slotLinkable` is false for another Type, another kind, or a linked slot.
  - A size run (5,000 staff, 15,000 ticks, 600 slots) gives totals that match plain set counts.

  The self-check prints `ok`.

## 2. Annual plan tab

- [x] 2.1 In `needs/+page.svelte` (design D4):
  - own `tab`, `year` and `typeId` as `$state` seeded from the URL, re-synced by one `$effect` on real navigations;
  - `mirror()` the address with the shallow `replaceState` on tab clicks, year changes, opening and closing;
  - compute `rows` once;
  - add the `plan` tab with its count from `planTotals(rows)`;
  - on this tab, the hero sub line and stats show the plan totals.

  Verify that `npm run check` passes.
- [x] 2.2 Add `needs/PlanTab.svelte` (design D5), taking `year` and `typeId` (bound) and `rows`:
  - dropdowns for year, category, Show and Sort, plus a search;
  - the month strip with created/planned and the behind marker;
  - rows with slots, months, covers / gap / more batches / seats, created, "also planned in" and the asked pill;
  - paging at 25, with clicking a row setting `typeId`.

  Verify that `npm run check` passes.
- [x] 2.3 Add `needs/PlanPanel.svelte` (design D6):
  - the side panel with its figures and "also planned in";
  - Add to plan with the preview line and default seats, plus the open-course note;
  - slots in month order: created ones (training link and Unlink) and uncreated ones (Behind, Create training, and click-to-edit with Remove kept apart);
  - Link an existing training through `linkTarget` and `trainingPeople`;
  - read-only for trainers;
  - Escape closes it when no dialog is open, and closing clears `typeId`.

  Verify that `npm run check` passes.

## 3. Create from a slot, and Requests

- [x] 3.1 Let `TrainingForm` prefill take a `window`, set in the constructor. In `create/+page.svelte` (design D7):
  - replace `need=type:` with `need=slot:<id>`, with `needFromSlot` returning null for a missing or linked slot;
  - fill in the slot kind, title, place, people from `slotPeople` and `slotWindow`;
  - add the derived intro (requesters kept, or the not-linked warning for another Type or kind);
  - on every save in `finish()`, run `linkSlot` (new training from a slot, when `slotLinkable`) or `syncSlotTicks`, with `trainingPeople(saved)`.

  Then remove `needFromType`, `typeNeed` and the `markPicksPlanned` call, and delete `requestStore.markPicksPlanned` and its assert. Verify with self-check asserts:
  - A form built with a window has those dates and isn't dirty.
  - Add mode syncs with the saved participants, not `form.people`.

  `npm run check` passes.
- [x] 3.2 In `TypeView.svelte`, change Plan to link to `?tab=plan&year=<planYearFor>&type=<id>`. Add "N planned" (`plannedCount`) in `TypeView` and on the `RequestsTab` Type rows (design D8). Make `RequestsTab` `urlFor()` delete `year` and `type`. Verify that `npm run check` passes and that no `need=type:` link remains (`grep`).

## 4. Final check

- [ ] 4.1 Run the self-check (prints `ok`) and `npm run check` (0 errors, 0 warnings). Then ask the user to check these in the browser:
  - Plan from Requests opens the Type's panel.
  - The year dropdown and the panel update the address and the header totals.
  - Adding slots updates the figures, month strip and header totals.
  - Create training pre-fills the form, and saving links the slot and marks only those people's ticks planned.
  - Editing that draft's People and saving updates the ticks.
  - Changing the Type or kind in the form shows the warning, and the slot stays uncreated.
  - Link existing and Unlink work.
  - Behind shows for passed months.
  - The filters, sorts and paging work.
  - Trainers can only view.
