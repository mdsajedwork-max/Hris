## 1. Calendar

- [x] 1.1 Create `learn/LearnCalendar.svelte` from the Schedule page's month grid: Trainings (default, sessions) and Courses (due dates, overdue red) tabs, month arrows, today highlighted and selected, day list (sessions with Join; courses with Open); verify with `npm run check`

## 2. Dashboard

- [x] 2.1 Below Learning at a glance, lay out the main column (Up next, Your trainings, Learning timeline) and a sticky right column with the calendar; stacked on narrow screens; verify with `npm run check`

## 3. Menu and redirect

- [x] 3.1 Remove `learn/schedule` from `menu.ts`; replace the Schedule page with a `+page.ts` redirect to the dashboard; point the dashboard session action in `progress/learner.ts` at the course; verify with `npm run check`

## 4. Verify

- [ ] 4.1 `npm run check` clean, then ask the user to test both calendar tabs, day picking, month arrows, Join, and the old Schedule link
