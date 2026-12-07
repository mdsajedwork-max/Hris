## 1. Exams tab

- [x] 1.1 Move the exam rows, counts and `hrefOf` from `learn/exams/+page.svelte` into Courses & Trainings; add the Exams tab (icon, count) between Trainings and Explore; verify with `npm run check`
- [x] 1.2 Exams tab content: search by course, filter strip Available / Locked / Completed (`&filter=`), `TestCell` grid, hero figures; verify with `npm run check`

## 2. Menu and redirect

- [x] 2.1 Remove `learn/exams` from `menu.ts`; replace the Exams page with a `+page.ts` redirect (`assigned` → `locked`); verify with `npm run check`

## 3. Verify

- [ ] 3.1 `npm run check` clean, then ask the user to test the tab, the filters, search, and old Exams links
