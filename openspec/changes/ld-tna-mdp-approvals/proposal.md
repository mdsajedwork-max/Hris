## Why

In `LMS_TNA_Workflow_Plan.md`, a submitted MDP goes to the employee's supervisor, who decides each training. It then goes to HR, who consolidates, approves and locks it (§3 S2–S3, §4.8, §5). P2 stops at "Pending Supervisor": nobody can act on a submitted MDP, so demand stays unapproved and P5 has nothing to plan from. This is roadmap phase **P3**, doc §13 sprint 3: *"End-to-end approval works."*

## What Changes

- **New: Team MDPs (Learn panel, supervisors only).**
  - **Who sees it:** the menu item appears when the acting person has direct reports, or has MDPs escalated to them. The list shows their team's MDPs with a status filter, how long each has waited, and bulk approve.
  - **Review page:**
    - the employee's details and five-year history;
    - each training with **Approve**, **Reject** (reason required), **Replace** (from the employee's eligible list) and **Add** (an eligible course, source Supervisor);
    - **Return** the whole MDP with a comment;
    - **Send to HR** once every training is decided.
  - **Nominate:** create and send an MDP for a direct report who has none. Its trainings have source Supervisor, and it goes straight to HR.
- **New: SLA and escalation** (doc §5; in-app, no email):
  - **Day 3:** a reminder on the supervisor's list and Learn dashboard, 3 working days after submit.
  - **Day 5:** after 5 working days the MDP shows **Escalated**, and the HOD can act on it in their Team MDPs. The HOD is the top of the employee's reporting line. When the HOD is the supervisor, the MDP goes to HR's queue instead.
- **New: HR review (Manage › TNA Cycles › a cycle › HR review).**
  - **Queue:** MDPs in Pending HR, plus escalated MDPs that have no separate HOD.
  - **Per training:**
    - catalogue lines: **HR Approve** or **Defer** (reason required);
    - Additional lines: map to a catalogue offering, keep as a **new course**, or **decline** (reason required).
  - **Whole MDP:** **Approve** it, which locks it; **Return** it with a comment; **Unlock** an approved MDP with a reason.
- **New: printable MDP** for an approved MDP: employee and supervisor blocks, approved trainings by category, and approval dates (doc §4.9, in our own layout until the sample form is shared).
- **MDP states** (doc §5):
  - Draft → Pending Supervisor → (Returned ↔ resubmit) → Pending HR → Approved;
  - HR can return an MDP or unlock it to Returned;
  - Escalated is shown, not stored.
- **Line statuses:** Proposed → Supervisor Approved / Rejected → HR Approved / Deferred.
- **Line sources:** Self or Supervisor.
- **Editing:** the employee can edit in Draft, Pending Supervisor (which takes it back to Draft) and Returned. From Pending HR onward it is locked.
- **Approval log:** every action is recorded with who, their role (Supervisor, HOD, HR), when and the comment, and shown on the MDP.
- **My MDP:**
  - each training shows its status and any reason;
  - a Returned MDP shows the comment and can be edited and resubmitted;
  - an Approved MDP can be printed.
- **Demand** counts trainings that are still wanted: not Rejected or Deferred, on MDPs in Pending Supervisor, Pending HR or Approved. Draft and Returned MDPs are left out.
- **Sample data:** sample MDPs at every stage. Some wait past day 3 and day 5, some are with HR, two are approved and one is returned, all with log entries.

**Defaults (roadmap, doc §14):**
- **HR approval** is required after the supervisor (Q3).
- **HOD** is an escalation point, not a second level (Q9).
- **Working days** use the HRIS's existing helper.
- **Replacing** a training rejects the old line ("Replaced by …") and adds the new one as Supervisor Approved.
- **A supervisor's Add** respects the category maximum.
- **HR "new course"** keeps the line as an Additional HR-approved training; creating the catalogue course is HR's job in the course lister.

**Out of scope:**
- email and SMS (no mail channel);
- HR approving on behalf after cycle close, and closing a cycle (P4);
- the MDP admin list, exports, dashboards and Add MDP on behalf by HR (P4);
- batches, priority and waitlist (P5).

## Capabilities

### New Capabilities
- `ld-mdp-approvals`: Team MDPs (list, review, line decisions, return, send to HR, bulk approve, nominate), SLA reminders and escalation to the HOD, HR review (line decisions, Additional mapping, approve and lock, return, unlock), the printable MDP, and the approval log.

### Modified Capabilities
- `ld-mdp`:
  - "MDP status and actions": new states, the edit rule, resubmitting after Return, printing an approved MDP;
  - "MDP lines and snapshot": line sources and statuses beyond Self and Proposed;
  - "Sample MDPs": MDPs at every stage.
- `ld-training-requests`: "Demand tab" counts only trainings still wanted, on MDPs past the employee.
- `ld-role-panels`: "Grouped L&D menu by role" gains Team MDPs, shown to supervisors only.

## Impact

- **Data:**
  - `src/lib/data/learning-development/tna/`:
    - `types.ts`: statuses, sources, reasons, log;
    - `approvals.ts` (new, pure): team of a supervisor, HOD, SLA state, line decisions, send and approve checks;
    - `mdp.ts`: demand filter, resubmit resets;
    - `cycles.svelte.ts`: supervisor, HOD and HR actions;
    - `seed.ts`: MDPs at every stage.
  - Storage key `ld-tna-cycles-v2`; v1 is dropped and reseeded.
- **Pages:**
  - new: `routes/learning-development/learn/team/+page.svelte`, `routes/learning-development/learn/mdp/print/+page.svelte`, components under `components/learning-development/approvals/`;
  - TNA Cycles editor: Setup | HR review tabs;
  - `MdpView.svelte`: statuses, reasons, Returned, print, log;
  - Learn dashboard: supervisor reminder;
  - `menu.ts` and `Sidebar.svelte`: a conditional menu item;
  - `training/selfcheck.ts`.
- No new dependencies.
- **Ordering:** depends on `ld-tna-cycle-mdp` (archive it first, after its own predecessors).
