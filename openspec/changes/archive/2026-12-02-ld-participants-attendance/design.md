## Context

- Live trainings (`IltTraining`) have `sessions[]` (date, start, venue), `sessionCount`, `sessionHours`, a `trainer` (internal or external) and `participants`.
- `progressStore` (`ld-progress-v1`) holds one record per enrollment, simulated by `initialProgress` and `advanceWeek`. Its `attended` field drives Overview man-hours (`metrics.manHours`).
- `certificateStore.ensure()` turns completions into certificates.
- The desk layout pattern, the `.dotfill` and `Columns` from `viz.css`, and `toCsv` from `metrics.ts` are reusable.
- Seed live training `t-6` (Fire Safety, certified, review mode) has sessions at +5 and +12 days, so today nothing is markable.

Requirements are in `specs/ld-attendance/spec.md`.

## Decisions

1. **Data** (`attendance/types.ts`):
   ```
   Mark = 'present' | 'late' | 'absent'
   AttendanceSheet { trainingId, marks: Record<sessionIndex, Record<employeeId, Mark>> }
   ```
   Stored as `{ sheets }` in `ld-attendance-v1`. A sheet exists only after the first mark, which is how "attendance-driven" is detected.

2. **Pure rules** (`attendance/rules.ts`):
   - `held(t, today)`: the indexes of sessions dated on or before today;
   - `cycle(mark | undefined)`: the cell click order;
   - `progressFromAttendance(t, sheet, empId, base)`: returns the progress record (attended, pct, status, startedAt, completedAt = the date of the last session attended when complete), keeping `attempts`;
   - `parseAttendanceCsv(text, t, today)`: returns `{ rows, problems }`;
   - `templateCsv(t, today)`;
   - `monthRows(...)` and `personRows(...)` for the hours report.

   Present and Late count as attended.

3. **Progress integration.** `progressStore.applyAttendance(t, sheet)` replaces the records of `t`'s participants with `progressFromAttendance`. `advanceWeek` skips records whose training has a sheet (the store passes in a set of training IDs that have attendance). After marking, the page calls `certificateStore.ensure()`. Certificates are never removed on corrections (a revoke is the manual path).

4. **Store** (`attendance/store.svelte.ts`): `load`, `sheet(id)`, `mark(trainingId, session, empId, mark | null)`, `allPresent(trainingId, session)` and `applyRows(trainingId, rows)`. Each saves, then calls `progressStore.applyAttendance` and `certificateStore.ensure()`. The L&D layout loads it, and the dev simulator's reset clears it.

5. **Seed.** `t-6`'s first session moves to `daysFromToday(-2)` and its window to −5…20. The training key moves to `ld-training-v7`.

6. **Menu.** The slug `participants-notifications` becomes `participants` (same position and icon). The route is built at `routes/learning-development/participants/+page.svelte`.

7. **UI** (`components/learning-development/participants/`):
   - **`AttendanceGrid`:** a sticky name column, one column per session with a header (date · time · venue) and "All present". Cells are square buttons in tone colours with a text letter (P, L or A) for accessibility, and the row total sits at the end.
   - **`UploadPanel`:** file input, problems list and template download.
   - **`HoursReport`:** month table plus a `Columns` chart of man-hours per month (internal and external side by side), and a person table with filters. Both have CSV export.
   - **Page:** hero, the attention panel, chips, and the training list (cards with a held-vs-marked `dotfill` bar).

## Risks / Trade-offs

- [The training storage key bump resets saved mock data] → The same approach as earlier L&D changes.
- [Corrections can make a "Completed" person incomplete, but their certificate stays] → This is intended: revoking stays a deliberate action.
- [A large grid (many people × sessions)] → Sessions are capped at 50 by the form. The grid scrolls horizontally, and the name column stays sticky.
