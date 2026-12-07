## Context

See proposal.md for the why. The current state that shapes the approach:

- **Trainings.** `IltTraining` (`training/types.ts`) holds `sessions: Session[]`, `participants`, and an optional internal `trainer`. A session has `date`, `start`, `mode` and `venue`/`link`, per `ld-training-delivery`.
- **Roles.** `role.svelte.ts` holds the acting role: `admin`, `trainer`, `employee`. Only admins publish; trainers are the internal trainer of a training.
- **Learner dashboard.** `routes/learning-development/learn/+page.svelte` uses `myTrainings(m.mine, m.today)` (upcoming only) and `joinState` for the session window. Finished trainings currently disappear with no other view.
- **Session end.** `joinState` already returns `'ended'` once `start + sessionHours` has passed; that is the moment a recording can be added.

## Goals / Non-Goals

**Goals:**
- Recordings as a list on the training, each tied to a session.
- Role-gated add, delete and invite actions.
- A Past trainings view for learners, derived from the same enrolment data.

**Non-Goals:**
- Hosting or streaming video. Recordings are links only.
- Watch tracking or completion from viewing.
- Notifications when a recording is added.
- External trainers submitting recordings.

## Decisions

### D1. Recordings live on the training
`IltTraining` gains `recordings: Recording[]`:

```
Recording { id, sessionKey, title, link, addedBy, addedAt, invited: string[] }
```

`sessionKey` is the session's `date + start`, which matches a session in `sessions`. An index would drift if sessions are reordered. Recordings whose session no longer exists are shown under "Other recordings" rather than dropped.

Missing field on old records reads as `[]`, so no migration beyond the storage key bump used by the delivery change.

**Alternative considered:** a separate store keyed by training id. Rejected: recordings change with the training and should be removed with it.

### D2. Permissions are checked where the action is taken
Add: the internal trainer of that training, or `admin`. Delete: `admin` only. Invite: `admin` only. The check is a pure function in a new `recordings/rules.ts`:

```
canAddRecording(role, personId, training) -> boolean
canDeleteRecording(role) -> boolean
```

The UI hides controls the role cannot use, and the store also refuses the write, so a hidden button is not the only guard.

### D3. Ended-session gate is pure
`recordings/rules.ts` exposes `sessionEnded(session, hours, now)`, which reuses `joinState` from `progress/learner.ts` so "ended" means the same thing for Join and for recordings.

### D4. Learner visibility
`progress/learner.ts` gets `pastTrainings(mine, today, personId)`:
- take live `ilt` enrolments where every session has ended;
- keep recordings where the person is enrolled (`participants`) or in `invited`;
- return items sorted by most recent session first.

Enrolment alone shows all recordings. An invite shows only that recording, so an invited non-enrolled person does not get a training card for the others. The dashboard shows a Past trainings card per training, listing only the recordings that person may watch.

### D5. Invitation to a recording
Admins pick people from the employee list in the training's Recordings panel. The person's id is added to `recording.invited`. Removing the invite is an admin action. Invitations are not emails in this change.

### D6. Watch
Watch is an `<a target="_blank" rel="noopener">` to `recording.link`. The link is validated as http(s) on save, so no `javascript:` link can be stored.

## Risks / Trade-offs

- **Session index drift:** mitigated by `sessionKey` matching and the "Other recordings" fallback (D1).
- **Stale enrolment:** the Past view uses the training's current `participants`; someone removed from a training loses access. This matches how enrolment works elsewhere.
- **Link rot:** links are typed in; the platform cannot check that a recording still plays. Accepted.
- **Mixed roles in the dev simulator:** `role.svelte.ts` is a dev switch until real sign-in exists, so "who can add" is only as strict as the simulated role. Noted for the sign-in change.
