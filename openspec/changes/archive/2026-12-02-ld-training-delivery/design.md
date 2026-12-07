## Context

See proposal.md for the why. The current state that shapes the approach:

- **Sessions.** `IltTraining.sessions: Session[]` with `{ date, start, venue }`. The wizard row labels the text field "Venue or link". Session length is the training's `sessionHours`.
- **Dashboard.** It already uses `DeskShell`, with a Continue Learning section, the "Your courses" `CellGrid` of `CourseCell`, charts and a timeline.
- **Learner helpers.** `progress/learner.ts` has `nextSession(t, today)` and `myEnrollments`.
- **Where sessions are shown.** The Schedule, the course player's live-training view, `invitations.ts` (`renderEmail`, the `{{sessions}}` line) and `TrainingView` all show sessions as date, time and venue.

## Goals / Non-Goals

**Goals:**
- Delivery per session, with backward-compatible reading.
- A learner-facing "Your trainings" section on the dashboard.
- A time-gated Join.

**Non-Goals:**
- Real calendar or meeting integrations; links are typed in.
- Attendance tracked from joining.
- Recording playback.
- Phone layouts.

## Decisions

### D1. `Session` gains `mode` and `link`, read with defaults
`Session` becomes `{ date, start, venue, mode?: 'in-person' | 'online', link?: string }`. A helper `deliveryOf(s)` returns `{ mode, venue, link }`, with `mode` defaulting to `'in-person'`.

All readers go through `deliveryOf`, so old stored sessions work without migration.

The training storage key is bumped once anyway, so the new sample sessions (online ones) load.

**Alternative considered:** a per-training mode. Rejected per the assumption in the proposal; per session covers both cases.

### D2. Learner training list and join window are pure helpers
In `progress/learner.ts`:
- `myTrainings(mine, today)`: live-training enrollments with an upcoming session, sorted by the next session's date and time. Each item has `{ x, next, index, delivery }`.
- `joinState(session, hours, now)`: returns `'early' | 'open' | 'ended'`.
  - `open` runs from start minus 15 minutes until start plus the session hours.
  - Times are taken as local time on the session date.

Both helpers are covered in the self-check. A `JoinButton` component uses `joinState` with a 30-second tick and shows the right label. It is shared by the dashboard, the Schedule and the player.

### D3. Dashboard
Replace the "Your courses" section with **Your trainings**:
- a `CellGrid` of `TrainingCell` items, styled like `CourseCell`;
- each cell has: the title, a "Today", "Tomorrow" or "In N days" tag, the date and time, a delivery line (map-pin icon with the venue, or video icon with "Online"), `JoinButton` when online, a session segment bar (attended / current / to come), and a link to the training page.

Continue Learning stays above it.

### D4. Wizard row
`CourseSessions` row gains a segmented In person / Online choice (`RadioGroup` or two pill buttons, using `pill()`). The second field switches between Venue and Meeting link.

In `validation.ts`, an online session with a link that is not `isVideoUrl`-style http(s) raises an error on that row's link field. The step-error mapping already sends session errors to the course step.

### D5. Emails and other screens
- **Emails:** `renderEmail`'s session line uses `deliveryOf`: "Online: <link>" or the venue.
- **Schedule and player:** show the delivery and `JoinButton`.
- **TrainingView** (admin) shows "Online" or the venue per session.

## Risks / Trade-offs

- [Local time vs a server time zone] → Sessions are local strings already. The join window uses the browser's local time, which is enough for the prototype.
- [The 15-minute open time is fixed] → It is a constant in one place (`JOIN_EARLY_MIN`). Make it a setting only if L&D asks.
- [Bumping the training key resets local test data again] → Accepted, as in earlier sample-data changes. Progress and the other stores are bumped together so they match.

## Migration Plan

- `deliveryOf` reads old sessions as in person.
- The storage keys are bumped so the new sample loads.
- Rollback is reverting the files.
