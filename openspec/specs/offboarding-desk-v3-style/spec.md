# offboarding-desk-v3-style Specification

## Purpose
Defines how the Offboarding role desks, their opened cases and Exit Settings look and are laid out. They follow Desk Page Pattern v3, so they match the Learning & Development pages.

## Requirements

### Requirement: Desk frame without a side panel
Team Exits, Exit Desk, Department Desk, Approval Desk and Exit Settings SHALL show the hero (title, eyebrow, one sentence, stats) followed by one content panel that spans the full width. There SHALL be no amber "Needs you" panel and no left attention column.

#### Scenario: Desk opens full width
- **WHEN** a user who may open Team Exits opens it
- **THEN** the hero with its stats is shown, and the tabs and list below it span the full width with no left panel

### Requirement: One main tab row
Each desk SHALL show exactly one row of main tabs, flush under the hero. Each tab is square, 56px high, with an icon, a label and a count after a "·". The selected tab SHALL have a light blue background and a 3px blue bar beneath it. Each tab SHALL be a link that names it in the address (`?tab=`), and a link that names a tab SHALL open it. There SHALL be no second tab or chip row under the main row.

#### Scenario: Team Exits tabs
- **WHEN** a Supervisor opens Team Exits
- **THEN** the tabs are Needs you, All, To forward, Exit tasks, Settlement and payment, and Closed, each with its count

#### Scenario: Opening a tab by link
- **WHEN** a user opens Approval Desk with `?tab=files`
- **THEN** the Files tab is selected

#### Scenario: Role-only tab
- **WHEN** the acting lane on Approval Desk is not GCPO
- **THEN** no Overdue tab is shown

### Requirement: "Needs you" tab
On Team Exits, Department Desk and Approval Desk, the first tab SHALL be "Needs you". On Exit Desk it SHALL be the existing "Inbox" tab. This tab lists the actions that wait on the acting role, one full-width row per action, showing the action title, the employee, the text, and the due date or note with its SLA mark, soonest due first. Selecting a row SHALL open that case. The tab SHALL be selected by default when it has at least one item; otherwise the next tab SHALL be selected.

#### Scenario: Default to Needs you
- **WHEN** IT opens Department Desk with 2 clearances waiting
- **THEN** "Needs you · 2" is selected and lists both, soonest due first

#### Scenario: Nothing waiting
- **WHEN** CFO opens Approval Desk with nothing waiting
- **THEN** the Files tab is selected and "Needs you" shows a count of 0

#### Scenario: Opening an action
- **WHEN** the user selects a row on "Needs you"
- **THEN** the case for that action opens, as it did from the amber panel

### Requirement: Controls at the end of the tab row
The month slider SHALL sit at the right end of the tab row as a square control the height of the row. A desk's main action SHALL be a square block the height of the row, in primary blue, placed last in the row: "Create exit case" on Exit Desk and "Report a death" on Team Exits.

#### Scenario: Create from Exit Desk
- **WHEN** HR selects "Create exit case" at the end of the tab row
- **THEN** the create page opens

### Requirement: Alert strip for overdue items
When the acting role has overdue actions, the desk SHALL show one full-width red strip directly under the tab row naming how many are overdue. Selecting it SHALL open the first overdue case. When nothing is overdue, no strip SHALL be shown.

#### Scenario: Overdue present
- **WHEN** Accounts opens Department Desk with 1 overdue clearance
- **THEN** a red strip under the tabs says 1 is overdue, and selecting it opens that case

#### Scenario: Nothing overdue
- **WHEN** nothing waiting on the role is overdue
- **THEN** no strip is shown

### Requirement: Full-width case lists
Case lists on the desks SHALL be full-width rows with square corners and lines between rows, not cards with gaps. Each row SHALL show the employee's name, designation and route, a stage progress bar, the current stage, the SLA mark or note, and how many items wait on the acting role. An empty list SHALL show a dashed, full-width empty row with the desk's existing empty text.

#### Scenario: Row content
- **WHEN** Exit Desk shows a case on the Accept tab
- **THEN** its row shows the name, designation · route, progress bar, stage, SLA mark and "N for you" when N > 0

#### Scenario: Empty tab
- **WHEN** a tab has no cases in the selected month
- **THEN** a dashed, full-width row shows the empty text

### Requirement: Opened case layout
An opened case on any desk SHALL start with a title band showing an eyebrow (the desk), the employee's name, designation and route, and the stage as a status chip, with a way back to the list. This band replaces the employee card and, on Exit Desk, the left summary panel. Its sections SHALL be full width and divided by lines. Paired decisions SHALL be one joined square pair with the primary action on the left. Destructive or bulk decisions SHALL ask for confirmation in place, not in a browser dialog.

#### Scenario: Approval decision
- **WHEN** IAC opens a file at its step
- **THEN** the title band shows the employee and stage, and the decision appears as joined Approve and Return buttons, Approve first

#### Scenario: Reject confirms in place
- **WHEN** the user chooses Reject on a decision
- **THEN** the button is replaced in the same spot by a question with "Yes, reject" and "Cancel", and nothing is recorded until "Yes, reject" is chosen

#### Scenario: Back to the list
- **WHEN** the user selects the back link in the title band
- **THEN** the desk list opens on the tab it was on

### Requirement: Exit Settings layout
Exit Settings SHALL show the setting groups as one main tab row and SHALL show each settings problem as a full-width alert strip under the tabs, with its "Mark confirmed" action. It SHALL have no left attention panel.

#### Scenario: Problem to confirm
- **WHEN** a setting group has an unconfirmed problem
- **THEN** an alert strip names it, and choosing "Mark confirmed" removes the strip

### Requirement: Behaviour unchanged
The restyle SHALL NOT change which cases appear, the counts, the workflow steps, what decisions record, or role and lane gating.

#### Scenario: Same counts
- **WHEN** a desk is opened before and after the change with the same data
- **THEN** the hero stats, tab counts and sidebar badge show the same numbers
