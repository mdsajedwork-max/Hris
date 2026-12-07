# offboarding-reports Specification

## Purpose
A Reports page where an admin picks a standard offboarding report, filters it, reads it as a table, and exports or prints it.

## Requirements

### Requirement: Reports page in the Offboarding menu
The system SHALL provide a Reports page, linked from the Offboarding menu directly under Admin Overview. It SHALL show data from every case in the case registry.

#### Scenario: Opening the page
- **WHEN** the user picks Reports in the Offboarding menu
- **THEN** the page opens with the first report, Exit register, selected

### Requirement: Report catalogue
The page SHALL list these reports in a left-hand pane, each with its title and its current row count:
- Exit register
- Pending clearances
- Overdue / SLA breaches
- Settlement & payments
- Notice shortfall
- Asset damage & dues
- Withdrawals
- Exit interview summary

Picking a report SHALL show it in the right-hand pane. The selected report SHALL be kept in the address (`?report=`).

#### Scenario: Picking a report
- **WHEN** the user picks Notice shortfall
- **THEN** the right pane shows the Notice shortfall table, and the address carries `?report=shortfall`

### Requirement: Report contents
Each report SHALL have these columns:

| Report | Columns |
|---|---|
| Exit register | One row per case: reference, employee, department, route, exit type, submitted, last working day, stage, status |
| Pending clearances | One row per clearance not yet released: reference, employee, department, clearance, status, due date, days open |
| Overdue / SLA breaches | One row per SLA item past due on an open case: reference, employee, item, owner, due date, days overdue |
| Settlement & payments | One row per case with a published Top Sheet: reference, employee, net amount, approval state, paid on, payment type |
| Notice shortfall | One row per accepted case with a shortfall: reference, employee, required days, served days, shortfall days, decision |
| Asset damage & dues | One row per clearance with dues or damage: reference, employee, clearance, amount, comment |
| Withdrawals | One row per withdrawn case or withdrawal request: reference, employee, requested on, decision, reason |
| Exit interview summary | One row per question: question, answers, average or top answer. It follows the same privacy rule as the Admin Overview (no names, and fewer than 3 answers shows "Too few answers to show") |

#### Scenario: Pending clearances rows
- **WHEN** a case has 9 clearances and 3 are released
- **THEN** Pending clearances lists that case's 6 open clearances

#### Scenario: Exit interview summary is private
- **WHEN** the user opens Exit interview summary
- **THEN** no row names an employee or a case

### Requirement: Filters
Each report SHALL offer the filters that apply to it, from:
- period (submitted in the last 30 or 90 days, this year, or all)
- department
- route
- stage
- exit type

Changing a filter SHALL update the table and the row count. Filters SHALL be kept in the address so a link opens the report already filtered.

#### Scenario: Filter by department
- **WHEN** the user sets Department to Sales on the Exit register
- **THEN** only cases from Sales are listed and the count updates

#### Scenario: Opened from a chart
- **WHEN** the address is `?report=clearances&dept=Accounts`
- **THEN** Pending clearances opens with Department set to Accounts

### Requirement: Sortable table with totals
The table SHALL sort by any column when its header is picked, and reverse the order when it is picked again. Reports with amounts SHALL end with a totals row. An empty result SHALL show "No rows match these filters".

#### Scenario: Sorting
- **WHEN** the user picks the "Days overdue" header twice
- **THEN** rows sort from most to fewest days overdue

#### Scenario: Totals
- **WHEN** the Settlement & payments report lists 5 cases
- **THEN** a totals row shows the sum of their net amounts

### Requirement: CSV export and print
The page SHALL offer **Export CSV** and **Print** for the shown report:
- **Export CSV** SHALL download the filtered, sorted rows with a header row, named after the report and today's date (for example `exit-register-2026-11-24.csv`). Values containing commas, quotes or line breaks SHALL be quoted.
- **Print** SHALL print only the report title, the filters in use and the table.

#### Scenario: Export
- **WHEN** the user exports the filtered Exit register
- **THEN** a CSV with only the listed rows, in the shown order, is downloaded

#### Scenario: Print
- **WHEN** the user picks Print
- **THEN** the browser's print view shows the report without the sidebar, catalogue or buttons
