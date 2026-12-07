## Why

The audit against `LMS_TNA_Workflow_Plan.md` found these gaps in admin settings, people's notices and planning detail:

**Cycle settings:**
- The supervisor deadline is fixed at a 3-day reminder and 5-day escalation in code; the doc's `cycle` table has `sup_sla_days`.
- "Escalated" can't be filtered in the admin MDPs list.
- There is no Reload.

**Team MDPs:** it only reads the published cycle, so after close supervisors see "No TNA cycle is open" and lose their team's MDPs, no-shows and reviews.

**Notifications (doc §8):**
- No banner when a cycle is published.
- No reminders to people who haven't submitted, 7, 3 and 1 days before close.
- No notice to the employee when the MDP is returned or when trainings are approved or rejected.
- No notice to the supervisor when a team member is enrolled.

**Planning (doc §6):**
- A batch has no trainer or venue (T5).
- Deferred trainings ("defer to next cycle", T4) never reach the next cycle.

This is phase G2 of the doc-gap plan.

## What Changes

- **Cycle settings:**
  - Supervisor **reminder days** (default 3) and **escalation days** (default 5) per cycle, as whole working days from 1 to 30, with the reminder before the escalation.
  - They are editable on a Draft or Published cycle.
  - Waiting times, reminders, escalation, HR's queue and the dashboards use the cycle's values.
- **Admin MDPs:**
  - the status filter gains **Escalated** (Pending Supervisor past the cycle's escalation days);
  - a **Reload** button re-reads the stored data and keeps the filters.
- **Team MDPs across cycles:**
  - a cycle dropdown (the published cycle by default, else the latest closed);
  - a closed cycle shows the team's MDPs read-only, with the After-training section;
  - nominating stays only for an open cycle.
- **Notices (in-app; email and SMS out of scope):**
  - **Cycle open banner:** a slim banner across the Learn pages while a cycle is open for the person and their MDP isn't submitted. It reads "<period> TNA is open until <date>" and offers Open My MDP. It can be dismissed for the day.
  - **Close countdown:** for people who haven't submitted, the banner and the dashboard item turn urgent at 7, 3 and 1 days before close ("3 days left to submit your MDP").
  - **Decision notices** on the employee's Learn dashboard, until they open the MDP:
    - "Your MDP was returned: <comment>";
    - "<n> trainings approved by your supervisor";
    - "<n> rejected";
    - "Your MDP was approved by HR".
  - **Enrolment notice:** the supervisor sees "<name> is enrolled in <training>" in Team MDPs' After-training and on the Learn dashboard, for 7 days after enrolment.
- **Batch trainer and venue:**
  - a batch gains a **trainer** (internal staff or external facilitator, from the training's trainer list) and a **venue** for in-person batches;
  - both show on the batch and the calendar tooltip, and are pre-filled into Create training.
- **Deferred to the next cycle:**
  - when a person opens their MDP in a later cycle, their trainings deferred in the previous closed cycle are listed as "Deferred last cycle" suggestions, each with **Add** when it is still offered to them;
  - adding one makes a normal line (source Self).
- **Guide:** shows the cycle-open banner and countdown on the employee dashboard, the decision notice after the supervisor acts, the admin MDPs filters and exports with the data-exceptions dashboard, trainer and venue in the batch step, and the supervisor's enrolment notice. All in English and Bangla.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `ld-tna-cycles`: "Cycle setup": reminder and escalation days.
- `ld-mdp-approvals`: "Reminder and escalation" uses the cycle's days; "Team MDPs" gets the cycle dropdown and works after close.
- `ld-mdp-admin`: "Filters" adds Escalated; "MDPs tab" adds Reload.
- `ld-mdp`:
  - "Open cycle reminder": the banner and the countdown;
  - adds "Decision notices" and "Deferred from the last cycle".
- `ld-tna-delivery`: adds "Enrolment notice".
- `ld-tna-batches`: "Batches" adds trainer and venue; "Create training from a batch" pre-fills them.
- `ld-demo-guide`: adds the guide steps for notices, admin and batch details.

## Impact

- **Data:**
  - `tna/types.ts`: `Cycle.sla?: { reminder; escalation }`; `Batch.trainer?: TrainerRef`, `Batch.venue?: string`; `Mdp.seenAt?` (for decision notices);
  - `tna/approvals.ts`: `slaOf` takes the cycle's days;
  - `tna/admin.ts`: Escalated filter;
  - `tna/notices.ts` (new, pure): banner state, countdown, decision notices, enrolment notices, deferred suggestions;
  - `cycles.svelte.ts`: `updateCycle` with `sla`, `markSeen`, batch fields, `reload()`.
- **UI:**
  - CycleEditor (SLA fields), MdpsTab (Escalated, Reload), Team page (cycle dropdown);
  - `learn/+layout` banner, Learn dashboard notices, MdpView "Deferred last cycle";
  - BatchEditor and CourseBatches (trainer and venue), the create page prefill.
- **Guide:** steps and markers.
- **Self-check:** `training/selfcheck.ts`.
- No new dependencies.
- **Ordering:** after `ld-tna-mdp-record`.
