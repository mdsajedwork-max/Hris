## Context

See proposal.md, under Why. Today:
- `employees.ts`'s `Employee` has id, name, department, designation, employment type, category, supervisorId, business and location.
- `startMdp` (`cycles.svelte.ts:202`) creates a blank contact.
- `snapshotFor` (`mdp.ts`) records the designation, level, department, cluster, business, location, contact and supervisor, but not the name.
- The print page (`learn/mdp/print/+page.svelte`, `?id=`) filters lines to `status === 'HR Approved'` (line 69).
- `reopen` (`cycles.svelte.ts:778`) doesn't log.
- `replace` and `addBySupervisor` (`approvals.ts:79,87`) take any offering.
- My MDP (`learn/mdp/+page.svelte`) lists MDPs as `RequestCell` cards.

## Goals / Non-Goals

**Goals:**
- Every field the doc's §4.2, §4.3 and §4.9 name is captured, recorded on submit and printed.
- Every rule is enforced in the store as well as the page.

**Non-Goals:**
- A signature image upload (doc question 6 is answered with a login-based acknowledgment).
- Real ERP data.

## Decisions

### 1. Sample master fields

`Employee` gains `dob`, `joiningDate`, `currentPosition`, `jobStartedOn`, `email` and `mobile`, all filled deterministically from the staff id's number so the sample never changes between loads:
- `dob`: between 1975 and 2000;
- `joiningDate`: 2008–2023;
- `jobStartedOn`: the joining date or later;
- `currentPosition`: the designation plus department, e.g. "Executive, Sales";
- `email`: `firstname.lastname@neoscorp.example`;
- `mobile`: `+8801` followed by 9 digits.

There is no type change elsewhere, because every consumer reads `Employee` by field.

### 2. Snapshot and acknowledgment

`MdpSnapshot` gains `name`, `dob`, `joiningDate`, `currentPosition`, `jobStartedOn`, `supervisorEmail` and `supervisorMobile`, all optional so stored MDPs still load; the print falls back to the live master when one is missing. `Mdp.acknowledged?: { by: string; at: string }`.

- **Confirmation box:** a local flag in MdpView.
- **Submit:** `submit(mdpId, by, today, confirmed = false)` adds V8 when not `confirmed`. On success it sets `acknowledged = { by, at: nowIso() }`. HR's on-behalf submit and supervisor nominations are their own acknowledgment: their call passes `confirmed: true`, and the log already says who did it.
- **Back to Draft:** `acknowledged` is cleared, so a resubmit needs a new confirmation.

`startMdp` pre-fills the contact from the master: `{ email: e.email, mobile: e.mobile, qualification: '' }`.

### 3. Eligibility in the store

`eligibleFor(cycle, employee, who)` in `cycle.ts` combines `inBusiness`, `inLevel` and `who.level !== null`:
- `startMdp` and `submit` refuse with "This cycle is not open to you" when it fails (submit adds it as an `Errors` key);
- `replace` and `addBySupervisor` take `who` and refuse with "This training is not offered to them" unless `eligible(o, who)`.

### 4. Logging Edit and Withdraw

`reopen(mdpId, today, kind: 'edit' | 'withdraw')` logs "Taken back to edit" or "Withdrawn" with the employee as actor. MdpView passes the kind.

### 5. My MDP table

A rounded-xl table in the `MdpsTab` style:
- SN, Period, Staff ID, Name, Designation, Department, Business, Email, Mobile, Status pill, Trainings;
- a period `<select>` above it;
- row actions as text buttons: View opens `?case=`, Edit opens and reopens, Print opens `print?id=`, Withdraw asks inline and then reopens.

Values come from the snapshot when submitted, else from the live master and contact. On narrow screens it scrolls sideways inside its rounded container.

### 6. Print

- Lines filtered to `['HR Approved', 'Scheduled', 'Enrolled', 'Completed', 'No-show']`, with a Status column, plus a "Deferred" table with reasons.
- Employee and supervisor blocks gain the new fields.
- **Acknowledgments:** the employee from `mdp.acknowledged`; the supervisor's send from the last log entry whose action starts with "Sent to HR" (or `sentAt` with `snapshot.supervisorId`'s name); HR from `approvedAt` and the "Approved" log actor.
- Marker `data-guide="print-sheet"` on the A4 sheet.

### 7. Guide

- `submitMdp` (actions) passes `confirmed: true`.
- **Act 2:** the `mdp-status` step's text mentions the pre-filled details, and a new `mdp-ack` target sits on the confirmation box with the submit step pointing at it.
- **Act 4:** after HR approval, a new step goes to `/learning-development/learn/mdp/print?id=<mdp>` (target `print-sheet`).
- **Act 6:** a new step goes to `/learning-development/learn/mdp` (target `mdp-list`, the table) before the Enrolled step.
- All new texts are `{ en, bn }`.

## Risks / Trade-offs

- [Stored sample MDPs from before this change lack the new snapshot fields] → the print and table fall back to the live master for missing fields. Reset sample data regenerates them.
- [The supervisor's acknowledgment time comes from the log] → `sendToHr` and `bulkApproveAndSend` already log "Sent to HR", so the lookup is reliable. The self-check covers it.
