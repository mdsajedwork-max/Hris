## Why

Courses (pre-recorded e-learning) and trainings (instructor-led) are different things. Today the learner dashboard puts both in one "Your courses" grid, which only repeats My Courses. Learners also cannot tell whether a training session is in a room or online, and there is nowhere to put a meeting link. The session form has a single "Venue or link" text field.

The dashboard should tell learners:
- which trainings are assigned to them and coming soon;
- when the next session is;
- where it happens: the room, or an online meeting they can join.

## What Changes

- **Dashboard:**
  - Remove the "Your courses" section. My Courses already lists every course.
  - Add a **Your trainings** section with the acting person's instructor-led trainings, upcoming first. Each card shows:
    - the next session's date and time;
    - "Today", "Tomorrow" or "In N days";
    - the delivery: **In person** with the venue, or **Online** with a **Join** link;
    - sessions attended out of the total.
  - Trainings whose sessions are all over drop off the section.
- **Each session gets a delivery mode:**
  - `in-person`: has a venue.
  - `online`: has a meeting link, e.g. Zoom or Teams.

  A training can mix modes across its sessions. Old sessions are read as in-person, keeping their venue text.
- **Join:** the link opens from 15 minutes before the start until the session ends. Before that, the button shows "Opens 15 min before".
- **Trainings wizard:** each session row gets an In person / Online choice and shows Venue or Meeting link to match. An online session must have a valid link before saving.
- **Other screens that show sessions** use the delivery too: Schedule, the course player's sessions, invitation emails (`{{sessions}}`), and the Attendance header.
- **Sample data:** some sessions become online with sample meeting links, including one in each department today or tomorrow.

## Capabilities

### New Capabilities
- `ld-training-delivery`: how a training session is delivered (in person or online), how learners see their assigned and upcoming trainings on the dashboard, and how they join online sessions.

### Modified Capabilities
<!-- None archived to modify; ld-elearning-platform and ld-ui-offboarding-alignment are unarchived. The dashboard change replaces their "Your courses" journey section. -->

## Impact

- **Data:**
  - `training/types.ts`: `Session` gets `mode` and `link`.
  - `training/draft.ts`: `blankSession`.
  - `training/validation.ts`: online sessions need a link.
  - `training/seed.ts`.
  - The training storage key is bumped once.
- **New helpers:** `progress/learner.ts` gets `myTrainings` and `joinState`.
- **UI:**
  - `routes/learning-development/learn/+page.svelte`
  - New `learn/TrainingCell.svelte`
  - `form/CourseSessions.svelte`
  - `learn/schedule/+page.svelte`
  - `learn/courses/[id]/+page.svelte`
  - `invitations.ts` (session text)
- **Assumption (the user did not answer):** the delivery mode is set per session, not per training. This was the recommended option.
