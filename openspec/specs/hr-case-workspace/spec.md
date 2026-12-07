# hr-case-workspace Specification

## Purpose
Defines the HR workspace for one case, with one panel per FRD step HR owns: acceptance, exit interview, clearance oversight, Top Sheet, approvals handling, closure and exceptions.

## Requirements

### Requirement: Guided case workspace
Opening a case SHALL show a stepper of the HR steps (Accept, Exit interview, Clearances, Top Sheet, Approvals, Close) with the current one open and finished ones collapsed to a summary, plus the activity log and comments.

#### Scenario: Current step
- **WHEN** a case is at HR acceptance
- **THEN** the Accept panel is open and later steps are upcoming

### Requirement: Accept, hold or reject
HR SHALL set the approved last working day and notice decision (served, shortfall, waived), see the shortfall deduction live, and Accept, Hold or Reject with a reason. Acceptance SHALL issue the acceptance letter and the clearance form variant for the route, create all clearance tasks in parallel, and notify the employee and department head. A Corporate or Factory or Sales variant and the handover-takeover requirement SHALL follow route and grade.

#### Scenario: Reject needs a reason
- **WHEN** HR rejects without a reason
- **THEN** the action is blocked with an error

#### Scenario: Earlier last day
- **WHEN** HR accepts an earlier last working day with a shortfall decision
- **THEN** the pro-rata deduction is added to the settlement

### Requirement: Exit interview
HR SHALL schedule the exit interview (mode, date, interviewer, template: Corporate or Sales) and record completion. Responses SHALL be visible to HR only. The Top Sheet SHALL NOT be submitted for review until the interview is done.

#### Scenario: Blocked
- **WHEN** HR tries to publish the Top Sheet before the interview is done
- **THEN** publication is blocked and the reason is shown

### Requirement: Clearance oversight
HR SHALL see the clearance board read-only with ageing, and SHALL be able to grant a gate exception with a reason (Head of HR). HR SHALL cross-check employment information and documents against the clearance form before the Top Sheet is prepared.

#### Scenario: Exception
- **WHEN** Head of HR grants an exception with a reason
- **THEN** the Top Sheet becomes available and the exception is logged

### Requirement: Top Sheet editing and publishing
HR SHALL prepare the Top Sheet from the system estimate with payable and deduction heads, add manual lines that need a reason and an attachment, choose the payment type, and publish a version. Every recalculation SHALL create a new version with a reason, and the calculation date SHALL be frozen. Negative net SHALL mark the case Recoverable. Missing bank details SHALL block Online payment.

#### Scenario: Manual line
- **WHEN** HR adds a manual line without a reason
- **THEN** it cannot be saved

#### Scenario: Recalculate
- **WHEN** HR changes a line and publishes again
- **THEN** a new version with its reason is created and earlier versions remain

### Requirement: Approvals handling
HR SHALL send the Top Sheet along the chain in FRD order and, when an approver returns it, see the reason, fix it and resubmit, restarting the SLA.

#### Scenario: Returned
- **WHEN** IAC returns the file with a comment
- **THEN** the case shows in the Returned tab with the comment and HR can resubmit

### Requirement: Close the case
After payment HR SHALL complete a closing checklist (employee marked inactive with last working day, release letter issued, personal file archived), handle an experience certificate request, and close the case.

#### Scenario: Incomplete checklist
- **WHEN** an item is unchecked
- **THEN** Close is disabled

### Requirement: Exceptions
HR SHALL approve or reject employee withdrawal requests with a reason (Head of HR approval after acceptance), see and acknowledge employee data-correction requests, handle a Recoverable case (Finance raises recovery, Head of HR and GCPO decide write-off or follow-up), and capture nominee documents for death cases.

#### Scenario: Withdrawal approved
- **WHEN** HR approves a withdrawal
- **THEN** the case closes as withdrawn and the employee sees it

### Requirement: Audit
Every HR action SHALL be recorded in the case activity log with actor, time and reason where given.

#### Scenario: Log
- **WHEN** HR publishes a Top Sheet version
- **THEN** a log entry names HR and the version
