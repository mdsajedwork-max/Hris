Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 Add the sample master fields (design 1), the new snapshot fields, `acknowledged`, contact pre-fill and V8 (design 2). Verify with self-check asserts:
  - every employee has a date of birth before their joining date, a valid email and mobile, and a current position;
  - a new MDP starts with the master's email and mobile;
  - submit without confirmation is refused with V8, and with it records `acknowledged` and the new snapshot fields;
  - reopening clears the acknowledgment.
- [x] 1.2 Add store eligibility (design 3) and logged Edit and Withdraw (design 4). Verify with self-check asserts:
  - `startMdp` and `submit` refuse an employee without a level or outside the cycle's businesses;
  - `replace` and `addBySupervisor` refuse an offering not open to the employee;
  - `reopen` logs "Taken back to edit" or "Withdrawn".

## 2. UI

- [x] 2.1 MdpView: the new employee and supervisor fields, and the confirmation box with its error (design 2). Verify `npm run check` passes.
- [x] 2.2 My MDP table with period filter and row actions (design 5). Verify `npm run check` passes.
- [x] 2.3 Print: every line from HR approval on with status, the Deferred table, full blocks, acknowledgments (design 6). Verify with a self-check assert that the print's line filter keeps Scheduled, Enrolled and Completed lines (exported helper), and that `npm run check` passes.

## 3. Guide

- [x] 3.1 Guide steps for the acknowledgment, print and list, in English and Bangla, with the submit action confirming (design 7). Verify the guide's actions self-check still passes, and add asserts that the new steps have English and Bangla text.

## 4. Checks

- [x] 4.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 4.2 Browser check by the user:
  - an MDP shows the new fields with contact pre-filled;
  - submit asks for confirmation;
  - My MDP is a table with filter and actions;
  - an approved, batched and completed MDP still prints its trainings with acknowledgments;
  - the guide shows the new steps in both languages.
