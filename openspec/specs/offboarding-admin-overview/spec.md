# offboarding-admin-overview Specification

## Purpose
A read-only dashboard that shows how offboarding is going across all cases: where they wait, how fast departments clear, why people leave, and who is leaving.

## Requirements

### Requirement: Admin Overview page in the Offboarding menu
The system SHALL provide an Admin Overview page, linked from the Offboarding menu above Team Exits. It SHALL open without switching role and SHALL show data from every case in the case registry.

#### Scenario: Opening the page
- **WHEN** the user picks Admin Overview in the Offboarding menu
- **THEN** the dashboard opens on its Overview tab, built from all cases

#### Scenario: Read only
- **WHEN** the user is on any Admin Overview tab
- **THEN** no control on the page changes a case

### Requirement: Hero figures
The page SHALL show four headline figures:
- active exits (cases not closed or withdrawn)
- overdue items (SLA items past due on open cases)
- average days from submission to payment (closed, paid cases only)
- settlement amount still to pay (published Top Sheets not yet paid)

#### Scenario: No paid cases yet
- **WHEN** no case has been paid
- **THEN** the average days figure shows "No payments yet" instead of a number

### Requirement: Dashboard tabs
The page SHALL have five tabs in one tab row: Overview, Pipeline, Clearances, Exit interview, and Attrition. The selected tab SHALL be kept in the address (`?tab=`) so a link or a reload opens the same tab.

#### Scenario: Reloading keeps the tab
- **WHEN** the user is on the Clearances tab and reloads the page
- **THEN** the Clearances tab is still open

### Requirement: Overview tab
The Overview tab SHALL show:
- up to four insight tiles, each naming one concrete fact (for example the slowest department, or the stage with the most overdue items)
- the funnel of cases by stage
- exits by month for the last 12 months
- reasons for leaving, as a share of cases

#### Scenario: Insight tiles
- **WHEN** the Accounts clearance has the longest average time to release
- **THEN** a tile names Accounts with its average days

### Requirement: Pipeline tab
The Pipeline tab SHALL show:
- open cases per stage
- the average days cases spend in each stage, with the stage's SLA marked, and stages over their SLA shown in the warning colour
- a list of the cases waiting longest in their stage; each row SHALL open that case on the Exit Desk

#### Scenario: Stage over SLA
- **WHEN** cases spend on average 9 working days in HR acceptance against an SLA of 5
- **THEN** that bar shows in the warning colour, with the SLA marked

#### Scenario: Opening a stuck case
- **WHEN** the user picks a case in the stuck list
- **THEN** the Exit Desk opens with that case

### Requirement: Clearances tab
The Clearances tab SHALL show, for each clearance department:
- the average days to release
- the share of clearances rejected at least once
- open clearances

It SHALL also show:
- the total dues and asset damage stated by departments
- the open checklist items grouped by department

#### Scenario: Department speed
- **WHEN** IT released 6 clearances in an average of 2 days and Accounts released 5 in 6 days
- **THEN** the department chart lists Accounts above IT, with those averages

### Requirement: Exit interview tab with private answers
The Exit interview tab SHALL show:
- the average for each rating question
- the "would rejoin" split
- the top reasons for leaving
- the written suggestions

Answers SHALL only appear as totals and averages. No employee name, case reference, or single person's full set of answers SHALL be shown. Written suggestions SHALL be shown without names and in an order unrelated to the cases. Any figure built from fewer than 3 answers SHALL show "Too few answers to show".

#### Scenario: Rating averages
- **WHEN** 8 employees answered "How would you rate the culture and teamwork?"
- **THEN** the tab shows the average out of 5 and "8 answers", with no names

#### Scenario: Too few answers
- **WHEN** only 2 employees answered a question
- **THEN** that question shows "Too few answers to show" instead of an average

#### Scenario: Suggestions are anonymous
- **WHEN** the user reads the written suggestions
- **THEN** each one shows its text only, with no name, department or date

### Requirement: Attrition tab
The Attrition tab SHALL show exits by:
- department
- route
- tenure band (under 1 year, 1–3, 3–5, 5+)
- job type

It SHALL also show notice served against notice required, as the share of cases with a shortfall.

#### Scenario: Tenure bands
- **WHEN** a leaver joined 2 years before their last working day
- **THEN** they count in the 1–3 years band

### Requirement: Charts link to reports
A chart bar or slice that stands for a group of cases SHALL open the matching report with that filter applied.

#### Scenario: From a department bar
- **WHEN** the user picks the Accounts bar on the Clearances tab
- **THEN** the Reports page opens on Pending clearances, filtered to Accounts
