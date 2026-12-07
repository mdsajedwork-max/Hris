## Context

See proposal.md, under Why. Today:
- `approvals.ts` has `REMINDER_DAYS = 3` and `ESCALATION_DAYS = 5` as constants; `slaOf(m, today)` uses them, and so do `hrQueue`, `waitingFor`, `pastSla` and the dashboards.
- The Team page derives everything from `cycleStore.published`.
- The Learn dashboard builds its attention list from `actionCenter`, the TNA reminder and `remindersFor`.
- `Batch` has no trainer or venue.
- The create page's `?need=batch:` path pre-fills from the batch.
- `MdpView` has no "deferred" section.

## Goals / Non-Goals

**Goals:**
- Every notice is computed from stored state by one pure module (`tna/notices.ts`), so pages only render it.
- Settings live on the cycle.

**Non-Goals:**
- Email, SMS or calendar invites.
- Push or real-time updates across tabs (Reload covers it).

## Decisions

### 1. SLA per cycle

`Cycle.sla?: { reminder: number; escalation: number }`. `slaDays(c) = c.sla ?? { reminder: 3, escalation: 5 }`.

`slaOf(m, today, days = DEFAULT)` takes the days. Callers look up the MDP's cycle; `cycleStore.slaOf(m, today)` wraps this so components don't change shape.

`validateCycle` checks:
- whole numbers from 1 to 30;
- `reminder < escalation`: "The reminder must come before the escalation".

`updateCycle` allows `sla` on a Published cycle, alongside `closes`.

### 2. Escalated filter and Reload

- **Filter:** `AdminFilter.status` accepts `'escalated'`, which `filterRoster` matches when `m.status === 'pending-supervisor' && slaOf(...).state === 'escalated'`.
- **Reload:** `cycleStore.reload()` sets `ready = false` and calls `ensure()`. MdpsTab's Reload button calls it, and the filters stay in the URL.

### 3. Team MDPs cycle dropdown

`?cycle=` on `/learn/team`, defaulting to `published ?? latest closed`. The `waiting`, `teamMdps` and `noMdp` lists derive from the chosen cycle.
- Nominating is shown only when `isOpen`.
- ReviewView is read-only for a closed cycle; its existing `live` flag already blocks actions.
- TeamDelivery already reads across cycles.

### 4. Notices (`tna/notices.ts`)

- **`cycleBanner(person, cycle, mdp, today)`** returns `{ text, urgent, daysLeft } | null`. It is urgent when `daysLeft <= 7`.
  - The text: "<period> TNA is open until <date>", or, when urgent, "<n> days left to submit your MDP" ("1 day left…").
  - The banner sits in `routes/learning-development/learn/+layout.svelte`: a slim `bg-primary-soft` bar, amber when urgent, with Open My MDP and a dismiss ×. The dismissal is stored per day in local storage (`ld-tna-banner-dismissed: <date>`).
- **`decisionNotices(mdp, cycle)`** reads the MDP's log entries newer than `mdp.seenAt`: "Returned" entries with their comment, approve and reject counts from supervisor entries, and "HR approved". `cycleStore.markSeen(mdpId)` sets `seenAt = nowIso()` and is called by MdpView on mount when the actor is the employee. The notices render on the Learn dashboard.
- **`enrolmentNotices(supervisorId, mdps, batches, trainingOf, today)`** returns lines that are Enrolled and whose "Enrolled in" log entry is within 7 days, on MDPs whose `snapshot.supervisorId` is the person, with the training's first session date. `deliveryReminders` gains this as a new `kind: 'enrolled'`, so TeamDelivery and the dashboard pick it up.
- **`deferredFromLast(cycles, mdps, employeeId, current)`** returns the employee's Deferred lines in the latest closed cycle before `current`, each with its course key and whether an offering in `current` is open to them and not yet chosen.

### 5. Batch trainer and venue

- `Batch.trainer?: TrainerRef` and `Batch.venue?: string`.
- **BatchEditor:** a trainer `<select>` grouping internal trainers (`trainingStore` internal list) and external facilitators, and a venue input (in person only).
- **Display:** CourseBatches shows "Trainer · Venue" in the batch's subtitle, and the calendar pill's `title` includes them.
- **Create page:** the `?need=batch:` prefill sets `form.draft.trainer` and, for in-person, each session's venue.

### 6. Deferred in MdpView

A "Deferred last cycle" section above the Additional section, shown while the MDP is editable. Each row has the title, the reason, and an **Add** button when an offering is open, which calls the existing add-line path for that category.

### 7. Guide additions

- **Act 2:** a new first step on `/learning-development/learn` (target `tna-banner`) showing the banner, then the existing MDP steps.
- **After act 3:** an employee step on `/learn` (target `decision-notice`, the dashboard item), with the usual role-switch card before it.
- **Act 4:** before HR review, steps on `view=mdps` (target `mdps-filters`, then `mdps-exports`) and `view=dashboard` (target `data-exceptions`).
- **Act 5:** the `addBatch` action sets `trainer` (the first internal trainer) and `venue: 'Training Room 2'`, and the batch step's text points at them.
- **Act 6:** after Enrolled, a supervisor step on `/learn/team` (target `team-after`) showing the enrolment notice.
- Every new text is `{ en, bn }`. New markers go on the banner, the dashboard notice, MdpsTab's filter row and exports, DashboardTab's exceptions card, and TeamDelivery.

## Risks / Trade-offs

- [More role switches make the guide longer (about 36 steps)] → each added step is short. The progress bar and act dots keep orientation.
- [Decision notices depend on log wording] → `notices.ts` matches the actions the store writes (`Approved`, `Rejected`, `Returned`, `HR approved`) through shared constants exported from `cycles.svelte.ts`, not literal strings.
