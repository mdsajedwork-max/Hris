## 1. Data

- [x] 1.1 Add `trainingHistory(trainings, sheets, records, personId, today)` to `progress/learner.ts` per design D2. Add self-check cases: attended, missed, not recorded, newest first, not-yet-finished left out. Verify the self-check prints `ok`.

## 2. Page

- [x] 2.1 `menu.ts`: rename the item to "Courses & Trainings". Verify with `npm run check`.
- [x] 2.2 `learn/courses/+page.svelte`:
  - tabs Courses | Trainings | Browse (pills with counts; `?tab=`);
  - the Courses tab limited to e-learning, with the existing filters, sort and search;
  - per-tab hero figures and amber panel (design D1).

  Verify with `npm run check`.
- [x] 2.3 Trainings tab:
  - Upcoming | Past pill filters;
  - Upcoming as a `CellGrid` of `TrainingCell` (from `myTrainings`);
  - Past as a `CellGrid` of `PastTrainingCell` with `marks`, the count, the certificate link and recordings;
  - empty states.

  Verify with `npm run check`.
- [x] 2.4 Extend `PastTrainingCell` with the optional `marks` row and count line (design D3). The dashboard usage stays unchanged. Verify with `npm run check`.

## 3. Wrap-up

- [x] 3.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test, as Employee:
  - the Courses tab has no trainings;
  - Trainings Upcoming with Join;
  - Trainings Past with attendance marks (Factory person for Fire Safety);
  - Browse unchanged;
  - the menu label.
