## 1. Data

- [x] 1.1 Add `requests/types.ts`, `requests/simulate.ts` (seed and week, no decline for mandatory) and `requests/needs.ts` (`groupDemand`, `suggestedNeeds`, `oldPending`). Extend the self-check:
  - deterministic seed;
  - no mandatory declines;
  - grouping is case- and space-insensitive;
  - the suggestion thresholds;
  - a personal finish date clears overdue.

  Verify the self-check prints `ok`.
- [x] 1.2 Add `requests/store.svelte.ts` (`ld-requests-v1`): acknowledge, markPlanned, approve and reject enrollment, approve and reject extension, move or keep a proposed time, `rsvpFor`, and a decision record on each. Add `trainingStore.moveSession`, `Progress.endDate` with `progressStore.setPersonalEnd`, and the `isOverdue` update. Hook up the dev simulator's week and reset. Verify with a store check script and `npm run check`.

## 2. Plan from a need

- [x] 2.2 Add the `?need=` pre-fill on the create page and `markPlanned` after save. Verify that planning from a group marks every requisition in it as planned.

## 3. Responses

- [x] 3.1 Rename the `accept-decline-propose` slug to `responses`. Add `routes/learning-development/responses/+page.svelte` (hero, attention, kind chips, Open/Decided toggle, search, `InboxItem` actions with a reason modal). Verify the menu opens it.
- [x] 3.2 Show the RSVP tag per participant on the attendance grid (from `ld-participants-attendance`). Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - approve an enrollment (check Invitations);
  - approve an extension (check overdue on the Overview);
  - move a session from a proposal;
  - press "Simulate a week" for new items.
