## 1. Levels, designations and clusters

- [x] 1.1 In `tna/groups.ts`, seed levels `top` / `mid` / `junior` (Top, Mid, Junior), set `SEED_DESIGNATIONS` to Appendix A.1's 32 designations with their levels, and seed the 17 cluster departments with rules for finance, factory, hr (HR, L&D), it and sales. Verify with a self-check assert of 3 levels, 32 designations and 17 clusters, with exactly 5 that have a rule.
- [x] 1.2 In `employees.ts`, rename the heads' designations GM → General Manager, DGM → Deputy General Manager, AGM → Assistant General Manager and CTO → Director, keeping Operator. Verify with a self-check assert that every sample employee except Operators has a level and that the heads are at `top`.
- [x] 1.3 Bump `groups.svelte.ts` to `ld-tna-groups-v4`, with v3 in `OLD_KEYS`. Verify `npm run check` passes.

## 2. Course records

- [x] 2.1 In `training/types.ts`, add `Course { id, title, defaultType: 'In-house' | 'External', competency: 'Soft Skills' | 'IT Skills' | 'Physio' | 'Functional', durationHours?, costPerHead? }`, `CourseType.courseId`, and `CatalogueDraft.courses`. Verify `npm run check` reports only the call sites still to update.
- [x] 2.2 In `training/store.svelte.ts`, save `courses` with the categories, copy them into the draft in `edit()`, and replace live courses in `publishCatalogue` and `discardCatalogue`. Bump the key to `ld-training-v18`, with v17 in `OLD_KEYS`. Verify with a self-check assert that publish replaces live courses and discard keeps them.
- [x] 2.3 Make `addType` reuse a course by `sameName` title or create one, with competency from the subject's name. Make `renameType` rename the course and every placement, refusing "A course with this name exists". Make `deleteType` drop a course that has no placements left. Verify with self-check asserts for reuse, a refused rename, a rename across placements, and removal with the last placement.
- [x] 2.4 Add `updateCourse(courseId, patch)` editing the draft. In `catalogueDraft.ts` `changes()`, add "Course details changed: <title>". Verify with a self-check assert on the change line.
- [x] 2.5 Confirm that `importCatalogue` places imported Types on existing courses through `addType`. Verify with a self-check assert importing a row whose Type title matches a course in another subject.

## 3. Course section

- [x] 3.1 In `FolderContents.svelte` at the Type level, add a Course section with:
  - the title and competency type;
  - an In-house/External select;
  - duration (hours) and cost-per-head number fields that save on change through `updateCourse`;
  - "Also placed in" paths.

  Match the existing divided-row panel style. Verify `npm run check` passes.

## 4. Sample catalogue (Appendix A)

- [x] 4.1 In `training/seed.ts`, replace the four invented categories with compact tables of Appendix A:
  - Soft Skills: 32 rows;
  - IT Skills: 12 rows;
  - Physio: 4 rows;
  - functional rows grouped by cluster id.

  Add a builder that produces `cat-common` and `cat-functional`, the subject and Type ids and `seenBy` from design decision 7, and `seedCourses` with one course per distinct title. Verify with self-check asserts on the counts (32/12/4 Common Types, 17 functional subjects each limited to its cluster) and on one course for "Workplace Efficiency & Productivity Improvement" with several placements.
- [x] 4.2 Retitle and re-place the 25 sample trainings, keeping their ids and records:
  - t-1 → Professional Etiquettes; t-13 → Professional Etiquettes · Batch 2;
  - t-19 → Bangladesh Labour Law; t-12 → Cybersecurity Awareness & Data Protection;
  - t-6 → Factory Administration & Compliance Management; t-18 → 5S for Productivity Improvement;
  - t-15 → Back Pain and Its Management; t-17 → Ergonomics Rehabilitation; t-24 → Flexibility and Stretching; t-4 (draft) → Text Neck Syndrome;
  - t-3 → Effective Coaching for Result; t-21 → Conflict Management; t-8 → Effective Supervisory Management;
  - t-22 → Agile / Situational Leadership; t-7 → Change Management; t-10 → Art of Priority Management;
  - t-16 and t-25 → Presentation Skills; t-9 → DISC Model for Effective Communication Skills;
  - t-11 → Customer Service Excellence; t-14 → Negotiation Master Class;
  - t-2 → Excel Essentials – Basic Level; t-20 → PivotTables & PivotCharts for Reporting;
  - t-23 → Forecasting the Future: Data-Driven Financial Planning; t-5 → Mastering Microsoft Outlook.

  Verify with a self-check assert that every training's `typeId` exists in the seed and that its title starts with that Type's course title.
- [x] 4.3 Move the `POPULAR` tick weights in `requests/simulate.ts` to the new Type ids, and bump `requests/store.svelte.ts` to `ld-requests-v7`. Verify with a self-check assert that every `POPULAR` id exists in the seed.

## 5. Checks

- [x] 5.1 Move the `training/selfcheck.ts` fixtures off the old ids and names (cat-technical, cat-compliance, sub-excel, sub-safety, type-excel-advanced, type-safety-fire, 'upper', 'Upper, Mid · all clusters') to the new ones. Verify `npm run check` passes and the self-check runs clean through `.selfcheck-run.mjs` (deleted after).
- [ ] 5.2 Browser check by the user: Training Needs shows Top/Mid/Junior and 17 clusters; the Course lister shows Common and Functional Training; a Type's Course section edits and publishes; adding a Type with an existing title reuses the course.
