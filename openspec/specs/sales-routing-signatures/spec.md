# sales-routing-signatures Specification

## Purpose
Defines Sales Admin's work at the Routing stage of a Sales resignation: collecting the Unit Director and Sales Head signatures and sending the original to HR (FRD step 2, SOP 6.1.3).

## Requirements

### Requirement: Sales Admin queue at Routing
For a Sales case that the supervisor has sent on, the Department Desk SHALL list the case for Sales Admin with the 4 working day due date from submission, until Sales Admin sends it to HR.

#### Scenario: Listed
- **WHEN** a supervisor sends a Sales resignation to Sales Admin
- **THEN** it appears in the Sales Admin queue with its SLA due date

### Requirement: Record both signatures
Sales Admin SHALL be able to record the Unit Director signature and the Sales Head signature, each with the signer's name and the date, from the case view.

#### Scenario: One signature
- **WHEN** only the Unit Director has signed
- **THEN** the case view shows one signature and one outstanding

### Requirement: Send to HR only when both signed
Sales Admin SHALL be able to send the original to HR only after both signatures are recorded. Sending SHALL move the case to HR acceptance and log the action.

#### Scenario: Blocked
- **WHEN** Sales Admin tries to send with a signature missing
- **THEN** the action is blocked and names the missing signature

#### Scenario: Sent
- **WHEN** both signatures are recorded and Sales Admin sends
- **THEN** the case moves to HR acceptance and the employee's tracker shows it

### Requirement: Visible to the supervisor, HR and employee
The recorded signatures SHALL appear in the activity log and in the Routing stage detail for the supervisor, HR and the employee.

#### Scenario: Employee view
- **WHEN** Sales Admin records the Sales Head signature
- **THEN** the employee's activity shows it
