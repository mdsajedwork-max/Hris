## Context

- **Where recordings live.** `IltTraining.recordings: Recording[]` stores `{ id, sessionKey: 'date start', title, link, addedBy, addedAt, invited }`. Only `t-6` has one in the seed.
- **How sessions are built in the seed.** The `ilt()` builder takes sessions with `daysFromToday(...)` dates. A recording's `sessionKey` must match `sessionKeyOf(session)` (`${date} ${start}`).
- **Who can see a recording.** `watchable()` decides visibility: everything when enrolled, otherwise only the recordings the person is invited to.

## Goals / Non-Goals

**Goals:**
- Dummy recordings that exercise every state.
- A plain help page in the existing frame.

**Non-Goals:**
- Playing video inside the app.
- Real Zoom or Teams integration.
- Phone layouts.

## Decisions

### D1. Recordings built from each training's own sessions
A small seed helper `recOf(sessionDate, start, title, link, by, invited?)` builds a recording with the matching `sessionKey`, so the dates stay correct relative to today.

The sample trainings with held sessions get these recordings:
- **t-6 Fire Safety:** keeps its existing recording and adds one for its other held session.
- **t-15 First Aid:** session 1 recording.
- **t-17 Safety Briefing:** the held sessions, except the latest one (left without a recording).
- **Past-only trainings from t-18 on:** one or two each.

The link types are mixed (`zoom.us/rec/share/...`, `teams.microsoft.com/l/meetup-recording/...`, `youtube.com/watch?v=...`). One recording is invite-only (`invited: ['E1010']`) on a training E1010 is not in.

Bump the training storage key, together with progress, requests, certificates and attendance, as earlier seed changes did.

### D2. Help page
Route: `learn/recordings-help/+page.svelte`, built on `DeskShell`.
- **Hero:** "How to watch recordings" and a one-line description.
- **Amber panel:** "Quick answers", three `AttentionItem`s: where they are, who can see them, and that Watch opens a new tab.
- **Content:** sections with `H` headings:
  - Find a recording (numbered steps);
  - Zoom / Teams / YouTube (a `CellGrid` of three cells: what happens, the sign-in note);
  - If it does not open (checklist);
  - When recordings appear (after the session ends; trainer or L&D adds them);
  - Missing one? (contact L&D through My Requests or the trainer).

There is no menu entry. It is reached from the help links.

### D3. Help links
- **`PastTrainingCell`:** a "How to watch?" link under the recordings list when there is at least one recording.
- **Training page, sessions grid:** the same link once, under the section heading, when any session has a recording.

## Risks / Trade-offs

- [Dummy links lead nowhere] → Accepted, as requested. The help page explains what a real link would do.
- [The seed key bump resets local test data] → As before.
