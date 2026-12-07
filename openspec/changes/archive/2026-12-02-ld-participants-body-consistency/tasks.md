## 1. Shared pieces

- [x] 1.1 Add `enrolled/Avatar.svelte` (initials from the name, size prop) and use it in `RosterTable` and `MiniProfile` in place of the inline initials. Verify with `npm run check`.
- [x] 1.2 Add `trainingFigures(t, sheet, today)` to `attendance/rules.ts` returning held, marked, rate, completed and per-session rates, and extend `training/selfcheck.ts`:
  - rate counts Present and Late over marked held cells, `null` when none are marked;
  - completed counts people who attended every session;
  - upcoming sessions are not counted as held.

  Verify the self-check prints `ok`.

## 2. Detail view

- [x] 2.1 In `participants/+page.svelte` add the fact tiles under the detail header (`CellGrid`), the "Attendance by session" section (`Columns`, empty state) and the "Attendance" and "Bulk upload" section titles with subtitles. Verify with `npm run check`.
- [x] 2.2 Restyle `AttendanceGrid`: avatar rows, soft word pills, dashed "—" for unmarked, outlined "All present" button, locked "Upcoming" columns; drop the legend. Keep the click cycle and totals. Verify with `npm run check`.
- [x] 2.3 Restyle `UploadPanel` with `Button` outline controls and no dashed card; keep applied and rejected rows. Verify with `npm run check`.

## 3. List and hours

- [x] 3.1 Replace the training cards with a `CoursesTab`-style table (training link, dot-matrix bar, participants, held, marked, upcoming, completed) and keep the empty state. Verify with `npm run check`.
- [x] 3.2 In `HoursReport` add avatars to the By-person table and align the section headings and subtitles. Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check`, then ask the user to open `/learning-development/participants`, `?training=t-6` and `?tab=hours`, and the Enrolled roster and mini profile (avatar refactor), and confirm the spec's scenarios.
