# offboarding-lifecycle Specification

## Purpose
Defines the end-to-end SOP (SOP/AVG/HR/24/005/v1-595) lifecycle for an employee separation case, from initiation to release and archive, including routes, gates, rework, withdrawal and SLA timing.

## Requirements

### Requirement: Case initiation with separation type and route
The system SHALL let a Super Admin initiate a separation case by selecting the employee, separation type (Resignation, Retirement, Termination, Dismissal, Discharge, Death) and route (Corporate, Factory, Sales), plus the requested Last Working Day (LWD). The route SHALL default from the employee's job station and SHALL be editable until Step 2 completes.

#### Scenario: Initiate a corporate resignation
- **WHEN** the Super Admin submits intake with type Resignation, route Corporate and an LWD
- **THEN** a case is created at Step 1 "Separation Notice" with all later steps upcoming and the case appears in the directory

#### Scenario: Missing mandatory intake data
- **WHEN** the Super Admin submits intake without an employee, type, route or LWD
- **THEN** the case is not created and the missing fields are indicated

### Requirement: Ten-step SOP lifecycle
Each case SHALL progress through these ordered steps, each with an owner department, SOP clause reference and SLA in working days:
1. Separation Notice (Dept Head; Sales route: Sales Admin) — 6.1.1 / 6.1.3 — 3 WD (Sales 4 WD)
2. HR Acceptance & Notice Decision (HR) — 6.1.2 / 6.3 — 2 WD
3. Handover & Exit Interview (Supervisor, HR) — 6.1.2 / 6.1.4 / 3.3
4. Departmental Clearances (multiple departments, in parallel) — 6.6.2 / 7.1–7.9
5. HR Final Settlement Top Sheet (HR) — 6.1.5 / 7.8 — 5 WD
6. Billing (Billing Section) — 6.6.2 #9
7. IAC Audit (IAC, Head of IAC) — 6.1.6 / 7.11 / 7.12 — 3 WD
8. Approvals (Head HR, Head F&A/CFO, GCPO) — 6.1.6 / 7.10 / 7.13
9. Payment (Accounts & Finance) — 6.4 — 3 WD
10. Closure & Release (HR) — 6.5

#### Scenario: Stepper reflects the ten steps
- **WHEN** a case dossier is opened
- **THEN** all applicable steps are shown in order with status (completed, in progress, upcoming, skipped, returned), owner and due date

#### Scenario: Steps 3 and 4 run in parallel
- **WHEN** Step 2 is completed
- **THEN** Step 3 and Step 4 both become in progress and can be worked in any order

### Requirement: Route and type determine applicable steps and departments
The system SHALL derive applicable work from the case's type and route.

#### Scenario: Death case
- **WHEN** a case has type Death
- **THEN** Step 1 records the death notification from the supervisor, the notice-period decision and exit interview are marked skipped (not applicable), and payment in Step 9 is made to a recorded nominee/legal heir

#### Scenario: Sales route
- **WHEN** a case has route Sales
- **THEN** Step 1 requires Unit Director and Sales Head signatures collected by Sales Admin, and Step 4 includes RSM/ASM clearance, distributor clearance letters and Sales Admin verification

#### Scenario: Handover required for TSM and above
- **WHEN** the employee is in Management or is Sales at TSM grade or above
- **THEN** Step 3 requires a completed handover-takeover form

### Requirement: Step gates
A step SHALL NOT be completed until all its mandatory work items are done. Step 5 SHALL NOT start until Step 3 and Step 4 are both complete.

#### Scenario: Blocked completion
- **WHEN** the Super Admin attempts to complete a step with pending mandatory items
- **THEN** completion is refused and the pending items are listed

#### Scenario: Top sheet waits for clearances and exit interview
- **WHEN** any department clearance is not Cleared or the exit interview (where applicable) is not recorded
- **THEN** Step 5 remains upcoming

### Requirement: Return for rework
The owners of Steps 6, 7 and 8 SHALL be able to return the file to HR (Step 5) with a mandatory query. A returned case SHALL show the query and SHALL require HR to resubmit, after which the file re-enters the returning step's sequence from Step 6.

#### Scenario: IAC returns the file
- **WHEN** the Super Admin, acting for IAC, returns the file with a query
- **THEN** Step 5 becomes in progress with a "Returned by IAC" flag and the query text, and Steps 6–8 reset to upcoming

#### Scenario: Return without query
- **WHEN** a return is attempted with an empty query
- **THEN** the return is refused

### Requirement: Withdrawal and cancellation
Before Step 5 starts, the Super Admin SHALL be able to withdraw (resignation retracted) or cancel a case with a mandatory reason. Withdrawn or cancelled cases SHALL be read-only and excluded from active KPIs.

#### Scenario: Resignation withdrawn
- **WHEN** a case in Step 3 or 4 is withdrawn with a reason
- **THEN** the case status becomes Withdrawn, no further actions are available, and it leaves the active count

#### Scenario: Withdrawal after settlement started
- **WHEN** a case is at Step 5 or later
- **THEN** the withdraw/cancel action is not available

### Requirement: SLA tracking
Each step SHALL show a due date computed in working days. Steps 4 onward SHALL be measured from the LWD per the SOP note; Steps 1–3 from the previous step's completion. A step past due and not complete SHALL be marked Overdue.

#### Scenario: Overdue clearance
- **WHEN** IT clearance (1 WD) is not complete one working day after its start
- **THEN** the IT clearance and Step 4 show Overdue

### Requirement: Closure and release
Step 10 SHALL require issuing the release/experience letter, marking the employee inactive, and archiving the personal file. On completion the case status SHALL become Closed and the case read-only. Backfill/replacement requisition is out of scope.

#### Scenario: Close a paid case
- **WHEN** Step 9 is complete and all Step 10 items are done
- **THEN** the case becomes Closed and moves to the archived view

#### Scenario: Close before payment
- **WHEN** Step 9 is not complete
- **THEN** Step 10 cannot be started
