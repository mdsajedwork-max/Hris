## Context

See proposal.md for the why. Current state:

- **Session shape.** `Session` in `training/types.ts` is `{ date, start, venue, mode?, link? }`. `mode` is optional and read as in person when missing. `venue` and `link` are both always stored.
- **Helper.** `deliveryOf(s)` returns `{ mode, venue, link }`. `placeOf` is defined and unused.
- **Direct reads that bypass the helper.** `OverviewTab.svelte:108` (`s.venue`) and `progress/learner.ts:121` (the "Next session" notice, `s.venue`). `invitations.ts` and `TrainingView.svelte` go through `deliveryOf`.
- **Form.** `form/CourseSessions.svelte` renders one row per session: Date, Start, a pill radio pair (In person / Online), then Venue or Meeting link. The mode default is written inline as `s.mode ?? 'in-person'`.
- **Validation.** `validation.ts` checks the link for online sessions only. Nothing checks the venue.
- **Wizard save.** `draft.ts` `fromDraft` rebuilds the training from the draft. Recordings were carried through in `ld-training-recordings`.
- **Storage.** Trainings are saved under a versioned key (`ld-training-v11` after recordings).

## Goals / Non-Goals

**Goals:**
- A session stores one location, so stale fields cannot exist.
- One "all sessions" choice for the common case, with explicit per-session overrides that survive later bulk changes.
- Every reader gets the place from one helper.
- Publishing requires a place for every session.

**Non-Goals:**
- Time zones for sessions. Times stay as local time, as in `ld-training-delivery`.
- Address validation or map links.
- Changing how Join works or when it opens.
- Changing recordings, invitations or certificates.

## Decisions

### D1. A session is a discriminated location
```
Session = { date, start, delivery: Delivery, overridden?: boolean }
Delivery = { mode: 'in-person', venue: string } | { mode: 'online', link: string }
```

TypeScript then requires every reader to handle both modes, and an online session has no venue field to show by mistake.

**Recordings keep working.** `sessionKey` is `date start`, which this shape keeps.

**Alternative considered:** keep three flat fields and clear the unused one on switch. Rejected: the stored record can still hold both, and every reader must remember the rule.

### D2. Migration on read, once
`toDelivery(s)` converts an old session when it is read:
- `mode` missing or `'in-person'` → `{ mode: 'in-person', venue: s.venue }`.
- `mode: 'online'` → `{ mode: 'online', link: s.link ?? '' }`. The leftover venue is dropped.

The storage key is bumped once (`ld-training-v12`), and `load()` writes back the converted records. The version bump makes the write-back a one-time event.

**Alternative considered:** migrate in place on load without a key bump. Rejected: a partial migration would leave a mix of old and new records if the load fails mid-way.

### D3. Delivery for all sessions is stored on the training
`IltTraining` gains `delivery: Delivery['mode']` as the all-sessions default. Each session has `overridden: true` only when the admin changes its mode away from the default. The row follows the default when `overridden` is false.

- Changing the all-sessions default updates only sessions where `overridden` is false. It never clears a flag.
- Only the row's own control sets the flag: `overridden` is true when the admin sets that row to a mode other than the default, and false when the admin sets it to match the default.
- Adding sessions (raising `sessionCount`) gives new rows the default and `overridden: false`.

Storing the default on the training is needed so new rows and later bulk changes know what to follow. Storing the flag on each session is needed so an override survives a bulk change.

### D4. Publish rule lives in validation
`validation.ts` adds `placeErrors(sessions)` that returns `sessions.<i>.venue` for an in-person session with an empty venue, and keeps the existing `sessions.<i>.link` rule for online sessions. `validatePublish` includes it; `validateSubmit` (used for review and saving live trainings) does not, so a draft and a pending review stay as they are today.

*Open question, recommended default:* whether `validateSubmit` (review) also requires the venue. Default: no, only publish. Confirm before apply.

### D5. One helper for every reader
`placeOf(s)` returns `'Online'`, the venue, or `'Venue to be confirmed'`. `deliveryOf` stays for code that needs the mode and the value. The three direct reads (`OverviewTab.svelte:108`, `learner.ts:121`, and `invitations.ts`'s `Online:`/venue line) switch to these helpers. `placeOf` is then used, not dead.

### D6. Form controls
- The delivery control is a `role="radiogroup"` with `role="radio"` options. Arrow keys move the selection; Space or Enter selects. This follows the WAI radio group pattern.
- Each row has one fixed-width slot after the time. Venue and link fields render in the same slot; the slot's width does not change with delivery.
- The "Delivery for all sessions" control is above the rows and uses the same radio group.

## Risks / Trade-offs

- **Migration on load.** A bug in `toDelivery` would change how every old session reads. Mitigation: the self-check covers old in-person, old online with a stale venue, and missing mode.
- **Override flag drift.** A flag can stay set after the default later changes to match the row. That is intended: the row keeps its own choice until the admin changes the row itself.
- **Stored shape change.** The `BREAKING` change in the proposal affects any code or data that reads `venue` directly. The grep in D5 finds the known readers; the TypeScript change finds the rest.
- **Recordings.** Recording keys (`date start`) are unchanged, but changing a session's date already orphans recordings (they show under "Other recordings"). This change does not fix that and does not make it worse.

## Open Questions

1. Should review (`validateSubmit`) also require a venue for in-person sessions? Recommended default: no, publish only.
2. Confirm the venue rule itself: the proposal assumes it, and the admin has not confirmed it yet.
