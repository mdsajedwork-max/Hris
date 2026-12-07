## 1. Data

- [x] 1.1 Add `attendance/types.ts` and `attendance/rules.ts`: `held`, `cycle`, `progressFromAttendance`, `parseAttendanceCsv`, `templateCsv`, `monthRows` and `personRows`. Extend the self-check:
  - Present and Late count, Absent does not;
  - completion at all sessions, dated at the last session;
  - future sessions cannot be marked;
  - CSV problems are reported (unknown person, bad session, future session, bad status);
  - internal vs external hours.

  Verify the self-check prints `ok`.
- [x] 1.2 Add `attendance/store.svelte.ts` (`ld-attendance-v1`), `progressStore.applyAttendance`, and the `advanceWeek` skip. Call `certificateStore.ensure` after marking, load the store in the layout, and include it in the reset. Seed `t-6` with a past session and bump the key to `ld-training-v7`. Verify with a store check (mark both sessions, then completed and a certificate) and `npm run check`.

## 2. Page

- [x] 2.1 Rename the menu slug to `participants`. Add `routes/learning-development/participants/+page.svelte` (hero, attention, chips, training list). Verify the menu opens it.
- [x] 2.2 Add `AttendanceGrid` (cycle cells, All present, upcoming columns, row totals) and `UploadPanel` (CSV apply, problems, template). Verify with `npm run check`.
- [x] 2.3 Add `HoursReport` (month table and chart, person table with filters, CSV export of the rows shown). Verify with `npm run check`.

## 3. Wrap-up

- [x] 3.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - mark Fire Safety's past session and check the Overview man-hours;
  - mark everyone at both sessions, then check Certificates;
  - upload a CSV;
  - export the hours report.
