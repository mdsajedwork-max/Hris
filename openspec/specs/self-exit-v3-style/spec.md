# self-exit-v3-style Specification

## Purpose
TBD - created by archiving change self-exit-v3-style. Update Purpose after archive.

## Requirements

### Requirement: Self exit pages without an amber panel or glow buttons
The Self exit overview, the apply form and the tracker SHALL show a hero followed by one full-width content panel. There SHALL be no amber side panel and no glowing call-to-action buttons on these pages.

#### Scenario: Overview opens full width
- **WHEN** an employee with no exit request opens Self exit process
- **THEN** the hero is followed by one panel spanning the full width, with no left panel

#### Scenario: Tracker opens full width
- **WHEN** an employee with a submitted request opens Self exit process
- **THEN** the tracker hero is followed by one panel spanning the full width, with no left panel

### Requirement: One main tab row per page
Each Self exit page SHALL show exactly one row of square, 56px main tabs flush under the hero, each with an icon, a label and, where there is something to count, a count after a "·". Tabs that switch content SHALL be links that name the tab in the address (`?tab=`).

#### Scenario: Overview tabs
- **WHEN** an employee opens the overview
- **THEN** the tabs are "Good to know" and "Your journey", and "Good to know" is selected

#### Scenario: Tracker tabs
- **WHEN** an employee opens the tracker
- **THEN** the tabs are "Needs you", "Progress" and "Activity"

#### Scenario: Tab by link
- **WHEN** an employee opens the tracker with `?tab=activity`
- **THEN** the Activity tab is selected and shows the activity list

### Requirement: Primary action at the end of the tab row
A page's main action SHALL be a square block the height of the tab row, at its right end. On the overview it is "Start exit process", with "Read documents" as a square neighbour. On the tracker it is "Update request", shown only while a reviewer's fix is open. The hero SHALL hold no buttons.

#### Scenario: Start from the overview
- **WHEN** the employee selects "Start exit process"
- **THEN** the apply form opens, as before

#### Scenario: Update request
- **WHEN** a reviewer has asked for a fix and the employee selects "Update request"
- **THEN** the form reopens on the step to fix, as before

#### Scenario: No fix open
- **WHEN** no fix is open
- **THEN** no "Update request" block is shown

### Requirement: Needs you on the tracker
The tracker's "Needs you" tab SHALL list the same items the attention panel listed (cheque to collect, fixes, rejected clearances, handover due, unread comments, pending withdrawal, profile correction), one full-width row each, with the same actions. It SHALL be selected by default when it has at least one item; otherwise "Progress" SHALL be selected. Actions that point to a part of the progress view SHALL open the Progress tab at that part.

#### Scenario: Default to Needs you
- **WHEN** a reviewer asked for a fix
- **THEN** "Needs you" is selected and lists the fix with "Update request"

#### Scenario: Nothing waiting
- **WHEN** nothing needs the employee
- **THEN** "Progress" is selected

#### Scenario: Open handover from Needs you
- **WHEN** the employee selects "Open handover"
- **THEN** the Progress tab opens at the handover form

#### Scenario: Reply to a comment
- **WHEN** the employee selects "Reply" on a new comment
- **THEN** the Progress tab opens with that comment's stage selected and comments are marked read, as before

### Requirement: Alert strip for an overdue handover
When the handover is overdue, the tracker SHALL show one full-width red strip under the tab row. Selecting it SHALL open the handover form. Otherwise no strip SHALL be shown.

#### Scenario: Handover overdue
- **WHEN** the handover window is overdue
- **THEN** a red strip under the tabs says so, and selecting it opens the handover form

### Requirement: Full-width data
The page's own lists, grids and statements (heads-up, journey, form figures, profile fields, notice summary, review summary, stage facts, exit tasks, clearances, assets, notices, settlement statement, approval chain, payment details, documents, activity) SHALL touch both side edges of the panel, with square corners and lines only above, below and between items. Boxes nested inside them (replies, uploads, handover fields, claim editor) MAY keep their rounded inset style.

#### Scenario: Settlement in the tracker and on a desk
- **WHEN** the settlement statement shows in the tracker or in an Approval Desk case
- **THEN** it spans the full width with square corners in both places

### Requirement: Joined pairs and in-place confirms
Paired actions SHALL be one joined square group, primary first. Withdrawing a request SHALL confirm in place, never through a browser dialog.

#### Scenario: Withdraw
- **WHEN** the employee selects "Withdraw request"
- **THEN** the question shows in place with a joined "Yes, withdraw" · "Keep my request" pair

### Requirement: Behaviour unchanged
The flow SHALL keep its data, steps, validation, saved drafts, submit and green-flood animations, and every action's result exactly as before.

#### Scenario: Submit still hands over to the tracker
- **WHEN** the employee signs and submits on the last step
- **THEN** the form leaves and the tracker appears in place, as before
