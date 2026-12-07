## MODIFIED Requirements

### Requirement: Demand tab
The Training Needs page SHALL offer a Demand tab after the Course & training lister, in place of the Requests tab. Demand SHALL be the lines of MDPs in Pending Supervisor, Pending HR or Approved in one TNA cycle, leaving out lines that are Rejected or Deferred. A cycle select SHALL list the Published and Closed cycles, newest period first, defaulting to the Published cycle or else the latest Closed one. Lines SHALL use the employee details recorded on the MDP, even when the employee is no longer in the employee master. Catalogue lines SHALL be shown in the folder structure of the cycle's offerings as it was at publish, Category > Subject > Type. Additional lines SHALL be shown under an "Additional (not in catalogue)" folder whose subjects are In-house and External and whose types are the titles, matched ignoring case and extra spaces. The tab's badge SHALL show the number of Types with demand in the default cycle.

#### Scenario: One line per person per Type
- **WHEN** an employee's submitted MDP has a line on a Type
- **THEN** that is one line, counted once for that person and that Type

#### Scenario: Summary
- **WHEN** a folder level is shown
- **THEN** a line above it shows the number of Types, distinct people and lines inside the current folder, after the filters

#### Scenario: Drafts left out
- **WHEN** an MDP is in Draft or Returned, or was taken back to Draft
- **THEN** its lines are not counted

#### Scenario: Rejected and deferred left out
- **WHEN** a supervisor rejects a line, or HR defers one
- **THEN** that line is no longer counted

#### Scenario: Catalogue changed after publish
- **WHEN** a Type was renamed, moved or deleted in the catalogue after the cycle was published
- **THEN** its lines are still listed under the name and folders it had at publish

#### Scenario: Additional lines
- **WHEN** two employees asked for "Power BI for sales" and "power bi for  sales" as External
- **THEN** both are counted under Additional (not in catalogue) / External / one type with 2 people

#### Scenario: Nothing asked
- **WHEN** the selected cycle has no submitted MDP
- **THEN** the tab says no MDP has been submitted in that cycle yet

#### Scenario: Pick a cycle
- **WHEN** HR picks a Closed cycle in the cycle select
- **THEN** the tab shows that cycle's demand from the top level

#### Scenario: No cycle
- **WHEN** no cycle is Published or Closed
- **THEN** the tab says demand appears once a TNA cycle is published, linking to TNA Cycles

#### Scenario: Open from a link
- **WHEN** the page is opened with `?tab=demand`
- **THEN** the Demand tab is shown at the top level of the folders

#### Scenario: Old links
- **WHEN** the page is opened with `?tab=requests` or `?tab=plan`
- **THEN** the Levels tab is shown
