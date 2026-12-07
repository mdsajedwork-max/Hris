## Purpose

Lets anyone reviewing the offboarding module see every screen, role, decision and hand-over of the exit flow on one map, and open any step straight into its screen and state with mock data, instead of switching roles and walking a case by hand.

## ADDED Requirements

### Requirement: Offboarding map page
The app SHALL show the offboarding menu as a mind map at `/offboarding-map`, on a full-screen canvas without the app frame, with the same controls as the L&D map: drag to move, scroll or buttons to zoom, Fit, Expand all, Collapse all, a Hand-overs toggle, a shape legend, and a details card for the picked shape. It SHALL start with the panels and their pages shown and everything under a page closed.

#### Scenario: Open the map
- **WHEN** the user opens `/offboarding-map`
- **THEN** the root shows six panels (Employee, Supervisor, HR, Departments, Approvers, System Admin) with their pages, fitted to the screen, without the sidebar or top bar

#### Scenario: Expand and collapse
- **WHEN** the user clicks a shape with a +, then clicks Collapse all
- **THEN** the shape opens to show its steps, and Collapse all returns the map to panels and pages

### Requirement: Shapes tell the step type and the acting role
Every flow step SHALL be shown as a user action, something the system does, a decision (with who decides) or a result, in the same shapes and legend as the L&D map. Pages for a desk shared by several roles SHALL be one page per role (Department Desk: IT, Accounts, RSM/ASM, Sales Admin; Approval Desk: IAC, Head of IAC, CFO, GCPO).

#### Scenario: Pick a decision
- **WHEN** the user picks "Accept, hold or reject?" under HR
- **THEN** the card shows it as a Decision, who decides (HR), and its three results

#### Scenario: Shared desk by role
- **WHEN** the user opens the Departments panel
- **THEN** IT, Accounts, RSM / ASM and Sales Admin appear as separate pages, each with the steps that role takes

### Requirement: Flow rules shown as decisions
The map SHALL show the rules the exit flow runs on as decisions with their results, at least: the supervisor forwarding versus the Sales route through Sales Admin signatures; HR accepting, holding or rejecting; the clearance gate (all mandatory clearances released, or a Head of HR exception); a clearance released with dues flowing into the Top Sheet; a negative net payable becoming Recoverable (written off or followed up); an approver approving, returning to HR or rejecting; and a lane skipped below its minimum net payable.

#### Scenario: Negative net
- **WHEN** the user opens the Top Sheet branch under HR
- **THEN** it shows "Net payable negative?" with results Paid by Accounts and Recoverable, and Recoverable leads to write off or follow up

### Requirement: Hand-overs between roles
Where a step starts or feeds a step for another role (an employee's resignation reaching the supervisor, a forwarded case reaching HR, HR's acceptance opening clearances in every department, a published Top Sheet reaching IAC, the last approval reaching Accounts for payment, payment reaching HR to close, a closed case reaching the employee's certificate request), the map SHALL draw a dashed, labelled arrow between the two shapes when both are shown. The details card SHALL list a shape's hand-overs in both directions with **Show**, which opens that branch and centres the other end. A shape whose far end is hidden in a closed branch SHALL shade the nearest shown shape above it.

#### Scenario: Forward reaches HR
- **WHEN** the user picks the supervisor's "Forward to HR"
- **THEN** the card lists "Leads to: Accept, hold or reject? (HR › Exit Desk)", and Show opens that branch and centres it with a dashed arrow between them

#### Scenario: Hidden end
- **WHEN** the picked shape has a hand-over to a shape inside a closed branch
- **THEN** the nearest shown shape above that branch is shaded

### Requirement: Open a step's screen
A shape that stands for a page, tab or flow step SHALL have a target (address and role). Picking it SHALL show **Open this screen**, which switches to that role, applies the shape's demo state if it has one, and opens the address in a new tab. A shape without its own target SHALL use the nearest one above it.

#### Scenario: Open a page
- **WHEN** the user picks "Approval Desk: CFO" and clicks Open this screen
- **THEN** the app acts as the CFO and opens the Approval Desk

#### Scenario: Tab shape
- **WHEN** the user picks the Accounts "Payments" tab and clicks Open this screen
- **THEN** the Department Desk opens as Accounts on its Payments tab

### Requirement: Demo states with mock data
A target MAY name a demo state that names a role, a screen and a sample case. Opening it SHALL first restore the sample cases to their original state (keeping the employee's own case), then show the case in that state on its desk, so the screen is the same every time however earlier cases were changed.

#### Scenario: Resignation put on hold
- **WHEN** the user opens the HR "Hold" result
- **THEN** the Exit Desk opens as HR on the case that is on hold, showing the hold reason

#### Scenario: Clearance rejected
- **WHEN** the user opens the supervisor's "Clearance rejected" result
- **THEN** Team Exits opens as Supervisor on the case whose supervisor clearance was rejected, showing the comment

#### Scenario: Approval returned and rejected
- **WHEN** the user opens the approver's "Return to HR" result, then the "Reject" result
- **THEN** each opens the Approval Desk as the lane's role on a file that shows a return, then a rejection, with its reason

#### Scenario: Clean again
- **WHEN** the user approves a sample file, then opens the same demo state again
- **THEN** the file shows as it was before the approval

#### Scenario: Death case
- **WHEN** the user opens the emergency-case result
- **THEN** Team Exits opens as Supervisor on the death case with the nominee shown and the employee's steps waived

### Requirement: Tabs open from the address
Team Exits, Department Desk, Approval Desk and Exit Settings SHALL open on the tab or filter named in the address, as Exit Desk already does, so a map shape for a tab can open it.

#### Scenario: Settings tab
- **WHEN** the user opens `/offboarding-management/exit-settings?tab=sla` as System Admin
- **THEN** the SLAs tab is shown

### Requirement: L&D map unchanged
The L&D map SHALL look and behave as before: the same shapes, controls, hand-overs, Open this screen and demo states.

#### Scenario: L&D map after the change
- **WHEN** the user opens `/learning-development-map`
- **THEN** it shows the same tree and controls as before, and Open this screen still opens its states
