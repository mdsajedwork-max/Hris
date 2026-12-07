## Context

See proposal.md (Why). What P2 left in place, and what shapes the approach:

- **Data.** `tna/types.ts` has `Mdp { status: 'draft' | 'pending-supervisor', lines, contact, manualSupervisorId?, snapshot?, submittedAt?, submittedBy? }`, and `MdpLine { source: 'Self', status: 'Proposed' }`.
- **Store.** `cycles.svelte.ts` (key `ld-tna-cycles-v1`) holds cycles and MDPs, with `startMdp`, `saveDraft`, `submit`, `reopen` and `clearLines`. `contextFor` is read-only and gives `who` and `done`.
- **Rules.** `mdp.ts` has `choosable`, `minimumFor`, `validateMdp`, `supervisorOf`, `snapshotFor`, `demandLines` and `snapshotWho`. `cycle.ts` has `isOpen` and `validSupervisor`.
- **Pages.** My MDP (`learn/mdp`, DeskShell plus `MdpView`), TNA Cycles (`tna-cycles`, page plus `CycleEditor`), and the Demand tab, which reads `cycleStore.demand`.
- **Supervisors.** Employees carry `supervisorId`: staff report to Managers, Managers to the department head, and heads to nobody. There is no supervisor role; the acting person comes from the dev switch.
- **Precedent.** The Appraisal module shows "Team Appraisals" only to supervisors (`Sidebar.svelte`, a `show` flag).
- **Dates.** Working days come from `offboardingDates.workingDaysBetween` (weekends and listed holidays). L&D has no simulated clock.

## Goals / Non-Goals

**Goals:**
- One pure module for every approval rule (who supervises, the HOD, SLA state, line decisions, send and approve checks), covered by the self-check.
- The store stays thin. Every action records a log entry.
- No new role: supervisor and HOD come from the reporting line of the acting person.

**Non-Goals:**
- Email and SMS.
- HR acting after cycle close (P4).
- A stored Escalated state.
- Editing the course catalogue from HR review.

## Decisions

### 1. Data shapes (`tna/types.ts`)
```ts
Mdp.status: 'draft' | 'pending-supervisor' | 'returned' | 'pending-hr' | 'approved'
MdpLine.source: 'Self' | 'Supervisor'
MdpLine.status: 'Proposed' | 'Supervisor Approved' | 'Rejected' | 'HR Approved' | 'Deferred'
MdpLine.reason?: string        // reject, defer, decline, "Replaced by …"
MdpLine.newCourse?: true       // HR kept an Additional line as a new course
Mdp.returnComment?: string
Mdp.nominatedBy?: string
Mdp.sentAt?; Mdp.approvedAt?
Mdp.log: LogEntry[]            // { at, by, role: 'Employee'|'Supervisor'|'HOD'|'HR', action, lineId?, comment? }
```
- `MDP_STATUS_LABEL` gains Returned, Pending HR and Approved.
- The store key moves to `ld-tna-cycles-v2`: v1 is dropped and reseeded, as earlier key bumps did.

### 2. Approval rules (`tna/approvals.ts`, pure)
- `approverOf(mdp, employees)`: the supervisor in the snapshot (P2 records it, including one entered by hand).
- `hodOf(employeeId, employees)`: follow `supervisorId` up from the employee until someone has none; that person is the HOD.
- `slaOf(mdp, today)`: for a `pending-supervisor` MDP, `workingDaysBetween(submittedAt, today)` gives `{ days, state }`, where state is `'ok' | 'reminder'` (≥ 3) or `'escalated'` (≥ 5).
- `waitingFor(personId, mdps, employees, today)`: MDPs where the person is the approver, plus escalated MDPs whose HOD is the person and differs from the approver. `hrQueue` holds `pending-hr` MDPs plus escalated ones where the HOD is the approver.
- `isSupervisor(personId, employees, mdps)`: someone's master supervisor, the snapshot supervisor of a submitted MDP, or the HOD of a waiting escalated MDP. This drives the menu item.
- `teamOf(personId, employees)`: direct reports, used for nominations and the "no MDP" list.
- Line actions are pure transforms on a copy:
  - `decide(line, 'approve' | 'reject', reason)`;
  - `replace(mdp, lineId, offering)`, which rejects the old line with "Replaced by <title>" and adds a Supervisor line;
  - `addBySupervisor(mdp, offering, cycle, who)`, refused above the category maximum counting non-Rejected lines.
- `canSend(mdp)`: no Proposed line. `canHrApprove(mdp)`: every non-Rejected line is HR Approved or Deferred.
- `resubmitReset(mdp)`: every line that isn't source Supervisor goes back to Proposed, and reasons are cleared.

*Alternative:* store Escalated. Rejected: it would go stale; deriving it from `submittedAt` and today is always correct.

### 3. Store actions (`cycles.svelte.ts`)
Every action takes `(mdpId, actorId, …, today)`. It checks that the actor may act: the approver, the HOD on an escalated MDP, or HR. It then applies the pure transform, appends a log entry and saves.

- **Supervisor:** `decideLine`, `replaceLine`, `addLine`, `returnMdp(comment)`, `sendToHr`, `bulkApproveAndSend(ids)`.
- **Nomination:** `nominate(employeeId, actorId)` creates a draft owned by the supervisor flow. `submitNomination` validates as the employee would (V1, V3–V7, without contact) and goes to `pending-hr`.
- **HR:** `hrDecideLine('approve' | 'defer', reason)`, `mapAdditional(lineId, offeringId)`, `keepAsNewCourse(lineId)`, `declineAdditional(lineId, reason)`, `hrApprove`, `hrReturn(comment)`, `unlock(reason)`.
- **Employee:** `submit` now also accepts `returned` (V1 still applies). It runs `resubmitReset` and refreshes the snapshot. `saveDraft` and `clearLines` accept `returned` too. `reopen` stays for Pending Supervisor only.
- **Rules everywhere:** a required reason or comment is refused when blank ("Give a reason"). HR and supervisor actions are not limited by the cycle's close date: the close date ends employee changes only.
- **Demand:** `demandLines` keeps lines where the MDP is in `pending-supervisor`, `pending-hr` or `approved` and the line is not Rejected or Deferred.

### 4. Menu
`LdMenuItem` gains an optional `show?: () => boolean`, which `Sidebar.svelte` applies, following the Appraisal precedent. `learn/team` has `show: () => cycleStore.isSupervisor(ldRole.personId)`. The page itself is a Learn page (every role may open it); for someone with no team it says so.

### 5. Pages
- **Team MDPs** (`learn/team/+page.svelte`, DeskShell):
  - stats: Waiting, Reminders, Escalated to you, Sent to HR;
  - amber panel: overdue and escalated items first;
  - grid: a waiting list as a rounded-xl divided list, with a checkbox per row for bulk approve, then a status filter (pill tabs) for the team's other MDPs, then "No MDP yet" reports with a Nominate action;
  - `?case=<id>` opens `ReviewView` in `components/learning-development/approvals/`:
    - the employee block and history;
    - lines in a divided list with Approve, and Reject, Replace and Undo as a quiet menu kept apart;
    - an inline reason field;
    - an Add select (the eligible list for the employee, from `choosable`);
    - the log;
    - action bar: Return (inline comment, set apart) and Send to HR.
  - Nominate opens the same `MdpView` form in a nominate mode for the report.
- **HR review:**
  - the cycle editor gets pill tabs Setup | HR review (`?cycle=<id>&view=review`);
  - HR review lists the queue as a divided list; opening an MDP (`&mdp=<id>`) shows `HrReviewView`: per line HR Approve or Defer, and for Additional lines Map (select of the cycle's eligible offerings), New course or Decline;
  - action bar: Approve MDP, plus Return set apart; Unlock on Approved MDPs.
- **MdpView:**
  - every status shows its banner, with the return comment;
  - each line shows a status pill and its reason;
  - Returned is editable and resubmits;
  - Approved shows a Print link;
  - the log sits at the bottom.
- **Print** (`learn/mdp/print/+page.svelte`): a print-only layout like `certificates/print`, with `@media print` hiding the shell. It opens for the employee, their approver or the admin, and shows a not-found or no-access message otherwise.
- **Learn dashboard:** an AttentionItem "N team MDPs waiting for you (M overdue)" linking to Team MDPs.

### 6. Sample data (`tna/seed.ts`)
After building submitted MDPs, the seed moves some along deterministically, in order of employee ID:
- every 4th submitted becomes Pending HR, with lines Supervisor Approved and one Rejected ("Not needed for this role");
- 2 of those become Approved, with lines HR Approved and one Deferred where possible;
- 1 becomes Returned with "Add one IT course";
- for SLA, 2 Pending Supervisor MDPs get `submittedAt` 3–4 working days back and 1 gets 6 working days back. The cycle opened 7 calendar days ago, so the open date moves to 10 days back to make room.

Each move appends the matching log entries. The self-check asserts the stage counts.

## Risks / Trade-offs

- **The supervisor comes from the snapshot, so a later change of supervisor in the master doesn't move waiting MDPs** → This matches the doc's snapshot rule. HR can return the MDP, and resubmitting refreshes it.
- **When the HOD is the supervisor (Managers), escalation lands with HR**, which the doc allows ("HR can approve on behalf") → The spec states it.
- **No working-day clock** → SLA demos depend on the seeded dates relative to today; a dev reset reseeds them.
- **The key bump drops P2 sample changes** → Acceptable for demo data.
- **The menu `show` predicate reads stores in the sidebar** → It is cheap: one pass over the employees and MDPs.

## Migration Plan

- Storage moves to `ld-tna-cycles-v2` (v1 cleared). There is no data migration.
- OpenSpec: archive `ld-tna-cycle-mdp` (and its predecessors) before this change, because its MODIFIED requirements build on P2's.
