## Why

FDD-02 FR-6.3 needs attendance recorded per participant per live-training session (individually or by bulk upload), and FR-6.4 needs physical-training and individual hour reports. Today a live training's "sessions attended" is simulated, so the Overview's man-hours and the certified live-training certificates rest on made-up numbers. The "Participants" sub-menu is a placeholder, and participant *lists* already exist in three places. The missing piece is **attendance**.

## What Changes

- **Participants page** at `/learning-development/participants`. The menu slug is renamed from `participants-notifications`, and the page is built at that exact address. It uses the same desk layout as the other L&D pages:
  - hero figures: live trainings, sessions held, attendance rate, man-hours, sessions this week;
  - an amber attention panel: sessions already held with nobody marked, and people absent from 2 or more sessions;
  - chips **Attendance · Hours report**.
- **Attendance tab:**
  - a list of live trainings (published or archived) with sessions held vs marked;
  - opening one (`?training=`) shows a **people × sessions grid**. Each cell cycles Present → Late → Absent → not marked, and each session column has **All present**;
  - only sessions on or before today can be marked;
  - **CSV upload** (employee ID, session number, status) reports unknown IDs, sessions and statuses without applying them, and offers a template download.
- **Attendance drives progress.** For a live training with any attendance marked, each participant's `attended` is the number of sessions marked Present or Late:
  - progress % is attended out of the session count;
  - status is In progress after the first session and **Completed** when every session is attended (completion dated at the last session);
  - "Simulate a week" no longer invents attendance for that training.

  Completion then flows to the Overview (real man-hours) and to **Certificates** (certified live trainings).
- **Hours report (FR-6.4):**
  - per month: sessions held, attendees, and internal vs external trainer man-hours;
  - per person: sessions attended and hours, filterable by department and designation;
  - both export as CSV.
- **Sample data:** Fire Safety's first session moves into the past, so there is attendance to mark. Training storage key `ld-training-v7` (sample data reloads once).

### Assumptions (recommended defaults, accepted by proceeding)
- Present and Late both count as attended. Future sessions cannot be marked. L&D Admin and Trainer only.

### Non-goals
- Facilitator self-service attendance, QR or check-in, and attendance for e-learning.

## Capabilities

### New Capabilities
- `ld-attendance`: per-session attendance for live trainings (grid, all-present, CSV upload); attendance as the source of a live training's progress, completion and man-hours; the hours report; and the Participants page.

### Modified Capabilities
_None in `openspec/specs/`._ Live-training progress stops being simulated once attendance exists (a behaviour of the in-flight `ld-learning-overview`).

## Impact

- New `src/lib/data/learning-development/attendance/` (types, pure rules: derive progress, CSV parsing, reports; store `ld-attendance-v1`).
- `progress/store.svelte.ts` (apply attendance, and skip simulation for trainings with attendance); certificates ensure after marking.
- `training/seed.ts` and the storage key; `menu.ts` slug.
- New route `src/routes/learning-development/participants/` and components under `components/learning-development/participants/`.
