## Why

An audit against `LMS_TNA_Workflow_Plan.md` §4.2–4.9 found the MDP record falls short of the doc.

**Data collection:**
- Missing employee fields: date of birth, joining date, current position, present-job start date.
- Official email and mobile are never pre-filled.
- The employee's name isn't kept with the submitted MDP.
- The supervisor block lacks email and mobile.

**Signature:** there is no signature or acknowledgment, so doc V8 is not met.

**Employee MDP list (§4.7):** cards instead of the doc's table, with no period filter.

**Print bug:** the printed MDP shows only lines that are still HR Approved, so trainings disappear from it once they are batched, enrolled or completed.

**Eligibility:**
- The store doesn't refuse an employee who isn't eligible (no level, outside the cycle's businesses or levels); only the page gate does.
- A supervisor's Replace and Add don't re-check eligibility.
- Withdrawing or editing a submitted MDP isn't logged.

This change makes the MDP record complete and trustworthy from collection to print. It is phase G1 of the doc-gap plan.

## What Changes

- **Employee master** (sample data) gains date of birth, joining date, current position, present-job start date, official email and mobile, deterministic per employee.
- **Employee details on the MDP:**
  - all of the above are shown read-only from the master;
  - official email and mobile are pre-filled and editable while Draft, and qualification stays free text;
  - on submit, the record keeps name, date of birth, joining date, current position and present-job start date with the other details.
- **Supervisor block** adds the supervisor's official email and mobile, and they are recorded on submit.
- **Acknowledgment (V8, doc open question 6: login-based instead of upload):**
  - Submit needs the box "I confirm this MDP is correct and complete" ticked.
  - The MDP records who acknowledged it and when.
  - Without it, submit is refused with "Confirm the MDP before you submit".
  - The supervisor's and HR's approvals already record who and when; the print shows all three as digital acknowledgments.
- **Printable MDP:**
  - It lists every training from HR approval onward (HR Approved, Scheduled, Enrolled, Completed or No-show) with its status, plus Deferred lines separately.
  - It shows the full employee block (with the new fields and qualification), the supervisor's email and mobile, and an acknowledgments block: employee acknowledged, supervisor sent to HR, HR approved, each with name and date and time.
  - Print is offered from the MDP once it is Approved, as today.
- **My MDP list (§4.7):**
  - a table with SN, Period, Staff ID, Name, Designation, Department, Business, Email, Mobile, Status and Trainings;
  - a period filter;
  - row actions: View, Edit (Draft or Returned), Print (Approved), Withdraw (Pending Supervisor, confirmed in place).
- **Store-level checks:**
  - starting or submitting an MDP is refused for someone the cycle doesn't cover (no level, outside its businesses or levels);
  - the supervisor's Replace and Add accept only trainings open to the employee;
  - Withdraw and Edit back to Draft are logged.
- **Guide:** in act 2 it points out the pre-filled contact details and the acknowledgment box, and its submit action ticks the box. A new step after HR approval opens the print view. A new step shows the My MDP list. All of it is in English and Bangla.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `ld-mdp`:
  - "Employee details": the new fields and pre-fill;
  - "Supervisor": email and mobile;
  - "Submit checks": V8 acknowledgment;
  - "My MDP page": the table, filter and row actions;
  - "MDP status and actions": Withdraw and Edit logged;
  - "MDP lines and snapshot": the new recorded fields and the acknowledgment.
- `ld-mdp-approvals`: "Printable MDP": every line from HR approval on, the full blocks and acknowledgments.
- `ld-demo-guide`: adds the guide steps for the acknowledgment, the print view and the MDP list.

## Impact

- **Data:**
  - `employees.ts`: new Employee fields, seeded deterministically;
  - `tna/types.ts`: `MdpSnapshot` gains `name`, `dob`, `joiningDate`, `currentPosition`, `jobStartedOn`, `supervisorEmail` and `supervisorMobile`; `Mdp` gains `acknowledged?: { by; at }`;
  - `tna/mdp.ts`: V8 and `snapshotFor`;
  - `tna/cycles.svelte.ts`: pre-filled contact in `startMdp`, eligibility checks in `startMdp`/`submit`, a log on `reopen`, `acknowledge`;
  - `tna/approvals.ts`: eligibility checks in `replace`/`addBySupervisor`.
- **UI:** `mdp/MdpView.svelte` (fields, acknowledgment box), `learn/mdp/+page.svelte` (table), `learn/mdp/print/+page.svelte`.
- **Guide:** `guide/steps.ts` and `guide/actions.ts`.
- **Self-check:** `training/selfcheck.ts`.
- No storage key change (new fields are optional on stored MDPs), and no new dependencies.
