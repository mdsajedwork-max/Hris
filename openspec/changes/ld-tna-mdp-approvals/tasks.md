Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 Extend `tna/types.ts` (design 1): statuses, sources, `reason`, `newCourse`, `returnComment`, `nominatedBy`, `sentAt`, `approvedAt`, `log` and labels. Move the store to `ld-tna-cycles-v2` with v1 in `OLD_KEYS`, and fill `log: []` in the seed and `startMdp`. Verify `npm run check` passes and the self-check runs clean.
- [x] 1.2 Add `tna/approvals.ts` (design 2): `approverOf`, `hodOf`, `slaOf`, `waitingFor`, `hrQueue`, `isSupervisor`, `teamOf`, `decide`, `replace`, `addBySupervisor`, `canSend`, `canHrApprove`, `resubmitReset`. Verify with self-check asserts:
  - the HOD of a Sales Executive is the Sales head, and the HOD of a Manager is the head (the same person as the approver);
  - SLA states at 2, 3 and 5 working days;
  - an escalated MDP is waiting for the head, and for HR when the head is the approver;
  - a reject without a reason is refused;
  - replace gives Rejected "Replaced by …" plus a Supervisor Approved line;
  - add is refused above the category maximum;
  - `canSend` needs no Proposed line, and `canHrApprove` needs every non-Rejected line decided;
  - `resubmitReset` keeps Supervisor lines.
- [x] 1.3 In `tna/mdp.ts`, make `demandLines` keep only Pending Supervisor, Pending HR and Approved MDPs, leaving out Rejected and Deferred lines. Verify with self-check asserts that Returned MDPs and rejected or deferred lines are left out.

## 2. Store actions

- [x] 2.1 Add the supervisor and HOD actions to `cycles.svelte.ts` (design 3): `decideLine`, `replaceLine`, `addLine`, `returnMdp`, `sendToHr`, `bulkApproveAndSend`, `nominate`, `submitNomination`, each checking the actor and writing the log. Verify with self-check asserts in the SSR stub:
  - only the approver, or the HOD on an escalated MDP, may act;
  - return needs a comment;
  - send needs every line decided;
  - bulk approve sends every ticked MDP;
  - a nomination goes to Pending HR with Supervisor lines and "Nominated by";
  - the log records role and reason.
- [x] 2.2 Add the HR actions: `hrDecideLine`, `mapAdditional`, `keepAsNewCourse`, `declineAdditional`, `hrApprove`, `hrReturn`, `unlock`. Also let the employee's `submit`, `saveDraft` and `clearLines` work on Returned MDPs, with `resubmitReset` and a fresh snapshot. Verify with self-check asserts:
  - defer and decline need a reason;
  - mapping turns an Additional line into an eligible catalogue line and logs the old title;
  - approve locks the MDP, so employee changes are refused;
  - unlock needs a reason and gives Returned;
  - resubmitting a Returned MDP gives Pending Supervisor.
- [x] 2.3 Move sample MDPs along in `tna/seed.ts` (design 6), with log entries. Verify with self-check asserts:
  - at least 3 Pending HR, 2 Approved and 1 Returned;
  - at least 2 reminders and 1 escalated;
  - still 18–24 submitted and 3–8 Draft;
  - determinism;
  - every Approved sample passes `canHrApprove`.

## 3. Menu and Team MDPs

- [x] 3.1 Add `show?` to `LdMenuItem` and apply it in `Sidebar.svelte`. Add `learn/team` "Team MDPs" after My MDP, shown when `cycleStore.isSupervisor(ldRole.personId)`. Verify with a self-check assert that `isSupervisor` is true for a Manager and false for an Executive with no reports, and that `npm run check` passes.
- [x] 3.2 Add `routes/learning-development/learn/team/+page.svelte` on DeskShell:
  - stats;
  - amber panel with reminders and escalations;
  - the waiting list with bulk Approve and send (inline confirm);
  - the status filter over the team's MDPs;
  - "No MDP yet" reports with Nominate;
  - the no-team message.

  Verify `npm run check` passes.
- [x] 3.3 Add `components/learning-development/approvals/ReviewView.svelte`:
  - employee block and history;
  - line actions (Approve; Reject, Replace and Undo set apart, with inline reasons);
  - Add from the eligible list;
  - log;
  - Return (inline comment) and Send to HR (with the count of undecided lines).

  Verify `npm run check` passes.
- [x] 3.4 Nominate: open `MdpView` in nominate mode for a report (the supervisor chooses lines; no contact fields), sent with `submitNomination`. Verify `npm run check` passes.

## 4. HR review

- [x] 4.1 Add Setup | HR review tabs to the cycle editor (`?view=review`) and the queue list (Pending HR plus escalated MDPs for HR). Verify `npm run check` passes.
- [x] 4.2 Add `components/learning-development/approvals/HrReviewView.svelte` (`&mdp=<id>`):
  - per line HR Approve or Defer;
  - for Additional lines, Map (select), New course or Decline;
  - Approve MDP, with Return set apart;
  - Unlock on Approved;
  - log;
  - HR acting as supervisor on escalated MDPs reuses `ReviewView`.

  Verify `npm run check` passes.

## 5. Employee side and print

- [x] 5.1 In `MdpView.svelte`:
  - status banners for Returned (with comment), Pending HR and Approved;
  - line status pills and reasons;
  - Returned editable and resubmitting;
  - "Nominated by";
  - Print link when Approved;
  - the log.

  Verify `npm run check` passes.
- [x] 5.2 Add `routes/learning-development/learn/mdp/print/+page.svelte`:
  - A4 print layout with employee and supervisor blocks, approved trainings by category, Deferred listed separately, and approval dates;
  - opens for the employee, their approver or the admin; otherwise a no-access message.

  Verify `npm run check` passes.
- [x] 5.3 Add the Learn dashboard reminder for supervisors ("N team MDPs waiting for you, M overdue", linking to Team MDPs). Verify `npm run check` passes.

## 6. Checks

- [x] 6.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [x] 6.2 Browser check by the user:
  - as a Manager: Team MDPs, review, reject, replace, add, return, send and bulk approve;
  - as a department head: an escalated MDP;
  - as an employee: Returned, resubmit, Approved and Print;
  - as the L&D Admin: HR review with defer, map and approve, and unlock;
  - Demand drops rejected and deferred lines.
