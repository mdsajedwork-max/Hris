# offboarding-superadmin-view Specification

## Purpose
Lets a Super Admin open and work every Offboarding desk from one role, without switching roles in the Dev simulator, in the same way as the Learning & Development Super Admin.

## Requirements

### Requirement: Super Admin is the default Offboarding role
The system SHALL offer a Super Admin role in Offboarding, and SHALL use it as the acting role when no role has been chosen under the current storage version.

#### Scenario: First visit
- **WHEN** a user opens any Offboarding page with no saved role
- **THEN** the acting role is Super Admin

#### Scenario: Role saved under the old version
- **WHEN** a user had saved "Employee" before this change and opens Offboarding
- **THEN** the acting role is Super Admin

#### Scenario: Switching role in the Dev simulator
- **WHEN** the user picks another role in the Dev simulator
- **THEN** that role is used and kept across reloads, and "Act as Super Admin" is still offered so the user can switch back

### Requirement: Super Admin opens every Offboarding page
The system SHALL let Super Admin open Team Exits, Exit Desk, Create exit case, Department Desk, Approval Desk and Exit Settings without showing the "not for your role" message. These pages SHALL show Super Admin the same content they show their own role.

#### Scenario: Single-role desks
- **WHEN** Super Admin opens Team Exits, Exit Desk, Create exit case or Exit Settings
- **THEN** the page shows what the Supervisor, HR, HR and System Admin see on it, respectively

#### Scenario: Other roles stay gated
- **WHEN** the acting role is, for example, IT and the user opens Exit Desk
- **THEN** the page shows the existing "not for your role" message

### Requirement: Default lane on multi-role desks
On Department Desk (lanes IT, Accounts, RSM/ASM, Sales Admin) and Approval Desk (lanes IAC, Head of IAC, CFO, GCPO), the system SHALL have Super Admin act as one default lane, chosen without any control on the page. The desk SHALL behave exactly as it does for that lane's role: the queue, the "Need you" actions, the stats, the desk tabs, the case view and the decisions. No lane picker SHALL appear on the page; to work another lane, the user acts as that role in the Dev simulator.

#### Scenario: Default lane
- **WHEN** Super Admin opens Approval Desk and CFO has the most items waiting
- **THEN** the desk shows the CFO queue

#### Scenario: No items waiting anywhere
- **WHEN** Super Admin opens Department Desk and no lane has items waiting
- **THEN** the desk shows the IT queue

#### Scenario: Opening a lane by link
- **WHEN** Super Admin opens Approval Desk with `?lane=gcpo`
- **THEN** the desk shows the GCPO queue

#### Scenario: Acting on a case
- **WHEN** Super Admin approves a file on Approval Desk while acting as Head of IAC by default
- **THEN** the decision is recorded as Head of IAC, exactly as if the user were acting as Head of IAC

#### Scenario: No lane picker on the page
- **WHEN** Super Admin opens Department Desk or Approval Desk
- **THEN** the page shows no lane tabs

#### Scenario: Another lane through the Dev simulator
- **WHEN** the user acts as Accounts in the Dev simulator and opens Department Desk
- **THEN** the desk shows the Accounts queue and the Clearances and Payments tabs

### Requirement: Sidebar counts for Super Admin
For Super Admin, the system SHALL show on the Department Desk and Approval Desk sidebar entries the total number of items waiting across all of that desk's lanes.

#### Scenario: Approval Desk badge
- **WHEN** the acting role is Super Admin, IAC has 2 items waiting and GCPO has 1
- **THEN** the Approval Desk sidebar badge shows 3
