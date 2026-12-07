# self-exit-exit-tasks Specification

## Purpose
Defines the employee-facing exit tasks that run after HR acceptance: exit interview status, handover and clearance-form submission, and the departmental clearance board with FRD rows and statuses.

## Requirements

### Requirement: Exit tasks board
After HR acceptance the tracker SHALL show an Exit tasks board with three parallel tracks: Exit interview, Handover and clearance form, and Departmental clearances. All tracks SHALL start together on acceptance.

#### Scenario: Acceptance
- **WHEN** HR accepts the resignation
- **THEN** the board appears with all three tracks active and the stage is Exit tasks

### Requirement: Exit interview status
The Exit interview track SHALL be read-only for the employee and show the scheduled date, the mode (face-to-face, online or phone) and whether it is completed. Until it is completed it SHALL be shown as a blocker for settlement.

#### Scenario: Scheduled
- **WHEN** HR has scheduled the interview
- **THEN** the employee sees its date and mode

#### Scenario: Not completed
- **WHEN** all clearances are done but the exit interview is not
- **THEN** the board states that settlement preparation waits for the exit interview

### Requirement: Handover window
The employee SHALL be able to complete the handover and submit the clearance form in the last three working days before the last working day. Before the window the task SHALL be visible with its opening date and may be saved as a draft. The task SHALL show a one-day-before reminder and an overdue state.

#### Scenario: Before window
- **WHEN** today is before the last-three-working-days window
- **THEN** the task shows when it opens and the employee can save a draft but not submit

#### Scenario: In window
- **WHEN** today is inside the window
- **THEN** the employee can submit

### Requirement: Handover content
The handover form SHALL capture a list of tasks, documents and credentials to hand over, the category-specific details for the employee's route (Factory: shift, equipment, certificates; Corporate: projects, details, system access; Management: team, successor, relationships, authority), and the successor's acknowledgement. Management grade SHALL also require the handover-takeover form. Fields in the appendices not yet supplied by HR SHALL be marked as assumed.

#### Scenario: Incomplete handover
- **WHEN** a required handover field is empty on submit
- **THEN** submit is blocked and the field shows an error

#### Scenario: Successor acknowledgement
- **WHEN** the successor acknowledges
- **THEN** their name and time are recorded and shown

### Requirement: Clearance form submission
Submitting the handover SHALL sign and submit the employee's clearance form (with e-signature) to HR or Admin; Sales employees SHALL submit to RSM or ASM.

#### Scenario: Submitted
- **WHEN** the employee submits
- **THEN** the clearance form shows as submitted with signature time and the recipient role

### Requirement: Clearance rows
The clearance board SHALL show one row per FRD clearance: Supervisor, Head of Department, Admin, Store, Canteen, AEFPS, IT, Finance and Accounts (Salary, Advance, Loan, TA/DA, Others), plus Legal and, when the employee is a nominated director, director-nomination withdrawal. The form's later sign-off rows (HR, Head of F and A or CFO, IAC, Head of IAC, GCPO) happen at FRD steps 9 and 10 and are shown in the approval chain instead. Sales employees SHALL also see RSM or ASM, Distributor and Sales Admin. Each row SHALL show owner, status, due date, comments, receive date and release date as available.

#### Scenario: Corporate employee
- **WHEN** a Corporate non-director employee opens the board
- **THEN** Legal is shown and director withdrawal and Sales rows are not

#### Scenario: Nominated director
- **WHEN** the employee is a nominated director
- **THEN** the director withdrawal row is shown and must be cleared

### Requirement: Clearance statuses and dues
Each clearance SHALL have a status of Waiting, In progress, Cleared, Cleared with dues, or Rejected. Cleared with dues SHALL show the dues amount and a comment. Rejected SHALL show the reason and return an action to the employee. Dues SHALL be listed as flowing into the settlement deductions.

#### Scenario: Cleared with dues
- **WHEN** a department clears with a dues amount
- **THEN** the row shows the amount and comment and the amount appears under deductions in the settlement estimate

#### Scenario: Rejected
- **WHEN** a department rejects the clearance
- **THEN** the employee sees the reason and an action to resolve it, and the item appears in Needs your attention

### Requirement: Asset return
The Admin row SHALL list assets per item (laptop, desktop, scanner, monitor, notepad, printer, official car, motorcycle, ID card) with returned or pending state, as applicable to the employee. IT damage values SHALL be shown with the amount.

#### Scenario: Pending asset
- **WHEN** an asset is not yet returned
- **THEN** it is listed as pending and the employee is told to return it

### Requirement: Sales distributor clearance
Sales officers SHALL be able to upload the distributor clearance on original letterhead, and see it verified by RSM or ASM and then Sales Admin.

#### Scenario: Upload
- **WHEN** a Sales officer uploads the letter
- **THEN** the Distributor row shows it received and awaiting verification

### Requirement: Clearance gate
The employee SHALL be shown that settlement preparation starts only when all mandatory clearances are released, the exit interview is complete and the clearance form is submitted, and that Head of HR can approve an exception with a reason.

#### Scenario: Gate waiting
- **WHEN** a mandatory clearance is not Cleared
- **THEN** the Settlement stage stays upcoming and the blocking items are named
