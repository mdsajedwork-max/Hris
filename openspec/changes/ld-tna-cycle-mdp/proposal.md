## Why

`LMS_TNA_Workflow_Plan.md` is the real plan for the system. In it, training demand comes from a **TNA cycle**: HR sets up and publishes a cycle (§3 S0), and each employee submits one **MDP** with lines chosen from filtered lists (§3 S1, §4.2–4.7). The app has neither. Demand today is "ticks" on catalogue Types, made any time with no cycle, no limits and no form, plus free-text requisitions that no HR screen shows. The Annual plan is built on those ticks, so it plans from unapproved, unlimited input, against doc §5 and §6.

This is roadmap phase **P2**, doc §13 sprint 2: *"Employee can submit valid MDP."* P1 (master data, `ld-tna-doc-master-data`) gave the levels, clusters and course records the form filters on.

## What Changes

- **New: TNA cycles (Manage > TNA Cycles, HR only).**
  - A cycle has:
    - an appraisal period (e.g. 2026-2027);
    - open and close dates;
    - category rules: Soft 1–2, IT 1–2, Physio 1, Functional 0–3, Additional 0–2;
    - eligible businesses and levels.
  - A **pre-check** lists unmapped designations, people with no supervisor, people with no cluster, and catalogue problems.
  - **Publishing** snapshots the live catalogue into the cycle's **offerings**. One offering is one Type placement: course, category (Soft / IT / Physio / Functional), levels and clusters. Later catalogue edits don't change a published cycle.
  - Lifecycle: Draft → Published; a Draft can be deleted. At most one cycle is published at a time. Closing a cycle is HR consolidation, after approvals (doc §3 S3), so it comes in P4; until then the close date ends employee changes.
- **New: My MDP (Learn).** One MDP per employee per cycle, laid out as in §4.2–4.4:
  - **Your details:** the appraisal period and the profile from the employee master, with Level and Cluster badges, plus editable official email, mobile and qualification.
  - **Supervisor:** taken from the employee master. When the master has none, the employee enters a supervisor's staff ID by hand, and the MDP is flagged "manual supervisor".
  - **Last five years training history:** completed courses show "Completed on …" and can't be picked.
  - **One section per category:** a counter and a dropdown of the offerings for the employee's level (Functional also by cluster).
  - **Additional lines:** title, In-house/External and justification.

  Further behaviour:
  - Dropdowns are searchable, chosen courses drop out of the other lists, and a completed course is checked again on submit.
  - The Learn Dashboard reminds an employee while their MDP is not submitted.
  - Submitting runs checks **V1–V7** plus a valid email and mobile, and moves the MDP to **Pending Supervisor**. Edit or Withdraw takes it back to Draft (§5).
  - An unmapped designation blocks the form, and no cluster hides Functional (§4.5).
  - Each line keeps its source (Self) and line status (Proposed), and the MDP stores a snapshot of the employee's details at submit (§7).
- **Demand replaces ticks.** The Training Needs **Requests** tab becomes **Demand**. It keeps the same folder drill-down, filters, breakdowns and pages, now counting lines of submitted MDPs in the published cycle and grouped by the cycle's offerings. Additional lines appear under their own folder. Level, cluster, business and location come from the MDP snapshot. **BREAKING:** ticks and their sample data are removed.
- **Removed: Annual plan.** The plan tab, plan slots, creating or linking a training from a slot, and the "planned" pills are removed. Doc §6 plans only from approved lines of a closed cycle; P5 builds cycle batches in their place. **BREAKING.**
- **Removed: free-text training requisitions.** The Requisitions tab and the New requisition form leave Learn > My Requests. Training that isn't in the catalogue is asked for as an MDP Additional line. My Requests keeps enrolment, extension and extra-attempt requests. Retires FDD FR-3.6, FR-9.13 and §5.5. FR-3.3/3.4/3.5, FR-9.5 and §5.2 are unchanged. **BREAKING.**
- **Employee master:** every employee gains a **business** and a **location** (the doc filters by both). The dev simulator's "Person" list offers every employee, so heads (no supervisor) and Operators (unmapped) can be tested.
- **Saved data:** requests data moves to a new key (ticks, slots and requisitions dropped; inbox items reseed). Cycles and MDPs get their own key, seeded with one open 2026-2027 cycle and sample MDPs.

**Defaults (roadmap, doc §14):**
- HR approval follows the supervisor's (P3).
- HOD is an escalation point only (P3).
- Caps: Functional 3, Additional 2.
- A course completed in the last 5 years is shown as done and can't be picked.
- Factory cluster is mapped by department.
- One catalogue for the whole group.
- The signature is the sign-in acknowledgement, so there is no upload and V8 is met by submitting.
- The sample MDP form layout (Q7) isn't needed until printing (P3).

**Out of scope:**
- email and SMS notifications: cycle published, close reminders, MDP submitted (doc §8; no mail channel yet);
- supervisor review, return, SLA and escalation, the HR review queue, lock and print (P3);
- closing a cycle, the MDP admin list, Export-1/2, dashboards and the closing demand report (P4);
- batches, assignment priority and waitlist (P5);
- attendance loop, history write-back and reports (P6);
- Master Sheet import (§12).

## Capabilities

### New Capabilities
- `ld-tna-cycles`: Manage > TNA Cycles. Covers:
  - cycle setup, category rules and eligibility;
  - the pre-check;
  - publishing with the offerings snapshot;
  - closing;
  - access and the menu entry.
- `ld-mdp`: Learn > My MDP. Covers:
  - one MDP per employee per cycle;
  - profile and supervisor;
  - the history panel;
  - filtered category sections and Additional lines;
  - V1–V7;
  - draft, submit, edit and withdraw;
  - the MDP list, lines and snapshot;
  - business and location on employees;
  - sample MDPs and the menu entry.

### Modified Capabilities
- `ld-training-requests`:
  - **renamed:** "Requests tab" becomes "Demand tab";
  - **modified, now counting submitted MDP lines per cycle:** Large request volumes, Folder drill-down, Find a type, People in a type, Type overview, Find a person in a type;
  - **removed:** Plan a training from a topic.
- `ld-annual-training-plan`: all requirements removed (the capability is retired).
- `ld-learner-requests`: "Training requisition" removed; "My Requests list" modified to one list without requisitions.
- `ld-responses`: "Simulated input" no longer mentions requisitions.
- `ld-role-panels`: the menu lists gain My MDP and TNA Cycles; TNA Cycles is admin-only; the Employee person list offers everyone.
- `ld-page-shell`: the example "New requisition" call to action becomes "Start MDP".
- `ld-training-needs`: the stale "Empty Training Needs page" requirement is removed (the page has had tabs since `ld-tna-levels-clusters`); the capability is retired.

## Impact

- **New code:**
  - `src/lib/data/learning-development/tna/`:
    - `cycle.ts` (pure: pre-check, window, defaults);
    - `offerings.ts` (pure: snapshot, eligibility, history);
    - `mdp.ts` (pure: checks V1–V7, demand lines);
    - `cycles.svelte.ts` (store, key `ld-tna-cycles-v1`);
    - `seed.ts`.
  - Routes `learn/mdp` and `tna-cycles`, with components under `src/lib/components/learning-development/mdp/` and `.../cycles/`.
- **Changed:**
  - `employees.ts`: business and location.
  - `role.svelte.ts`: `peopleFor`.
  - `menu.ts`: two entries; `tna-cycles` admin-only.
  - `training/types.ts`: `categoryOfSubject`, moved from the store's private `competencyOf`; `training/store.svelte.ts` uses it.
  - `requests/`: types, store (key v8), simulate, needs. Ticks, slots, the plan helpers and requisitions are removed; `normTopic` is kept.
  - Training Needs page, `RequestsTab.svelte`, `TypeView.svelte`.
  - `create-plan-training/create/+page.svelte`: `?need=` paths removed.
  - `learn/requests/+page.svelte`, `learn/recordings-help/+page.svelte`, `engagement/seed.ts` (FAQ text).
  - `LdDevSimulator.svelte`: reset includes cycles and MDPs.
  - `+layout.svelte`: comment.
  - `training/selfcheck.ts`.
- **Deleted:** `needs/PlanTab.svelte`, `needs/PlanPanel.svelte`.
- No new dependencies.
- **Supersedes:** the unverified browser checks of `ld-requests-type-picks`, `ld-annual-training-plan`, `ld-training-requests-tab` and `ld-training-requests-scale`.
- **Phase numbering:** `ld-tna-doc-master-data` numbered the later phases differently. This change follows doc §13: P3 approvals, P4 admin and exports, P5 batches, P6 delivery.
- **Ordering:** archive the L&D backlog first, in creation order. In particular:
  - `ld-elearning-platform`;
  - `ld-participants-attendance`, then `ld-needs-and-responses`;
  - `ld-training-needs-blank`;
  - `ld-training-requests-tab`, then `-scale`, `ld-requests-type-picks`, `ld-annual-training-plan`;
  - the course-lister chain, `ld-tna-levels-clusters` and `ld-tna-doc-master-data`.

  Archived earlier than these, this change's REMOVED deltas would be ignored, and the MODIFIED and RENAMED ones would fail.
