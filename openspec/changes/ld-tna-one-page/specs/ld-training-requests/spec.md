## MODIFIED Requirements

### Requirement: Demand tab
The Collect stage of a cycle on the Training Needs Analysis page SHALL offer a **Demand** view after Dashboard. Demand SHALL be the lines of MDPs in Pending Supervisor, Pending HR or Approved in one TNA cycle, leaving out lines that are Rejected or Deferred. The cycle SHALL be the one chosen in the page's cycle dropdown; the view has no cycle select of its own. Lines SHALL use the employee details recorded on the MDP, even when the employee is no longer in the employee master. Catalogue lines SHALL be shown in the folder structure of the cycle's offerings as it was at publish, Category > Subject > Type. Additional lines SHALL be shown under an "Additional (not in catalogue)" folder whose subjects are In-house and External and whose types are the titles, matched ignoring case and extra spaces. The view's pill SHALL show the number of Types with demand in the selected cycle.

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
- **WHEN** HR picks a Closed cycle in the page's cycle dropdown while on Demand
- **THEN** the view shows that cycle's demand from the top level

#### Scenario: Open from a link
- **WHEN** the page is opened with `?cycle=<id>&view=demand`
- **THEN** that cycle's Demand view is shown at the top level of the folders

#### Scenario: Old links
- **WHEN** the old Training Needs address is opened with `?tab=demand`, `?tab=requests` or `?tab=plan`
- **THEN** it redirects to the selected cycle's Demand view for `demand`, and to Master data › Levels otherwise
