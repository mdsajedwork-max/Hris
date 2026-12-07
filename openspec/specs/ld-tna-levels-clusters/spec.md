# ld-tna-levels-clusters Specification

## Purpose
Lets the L&D admin sort every employee into one level and one cluster with saved, editable rules, so training-needs work always reflects the current employee master without yearly rework.

## Requirements

### Requirement: Designation levels
Levels SHALL be an ordered list, seeded Upper, Mid and Low. A level SHALL belong to a designation, not to an employee: each designation has at most one level, and an employee's level SHALL be the level of their designation, compared ignoring case and extra spaces. The Levels tab SHALL list every designation in the employee master, plus designations added by the admin that nobody holds yet (seeded from the master sheet), with headcount and a level select. Unassigned designations SHALL be listed first. The admin SHALL be able to add, rename, reorder and delete levels; deleting a level SHALL leave its designations unassigned after confirming. The admin SHALL be able to add a designation (unique, ignoring case and spaces) and remove one that nobody holds.

#### Scenario: Employee takes designation level
- **WHEN** Manager is set to Mid
- **THEN** every employee with designation Manager is at level Mid

#### Scenario: Unassigned designation
- **WHEN** Operator has no level
- **THEN** Operator is listed first as Unassigned, and every Operator counts as without a level

#### Scenario: Delete a level
- **WHEN** the admin deletes Mid and confirms
- **THEN** Manager and the other Mid designations become unassigned

### Requirement: Group rules
A cluster SHALL be defined by a rule with four optional conditions: Department, Employment type, Designation and Category. Each condition is a set of values. A person SHALL match the conditions when, for every condition that has values, their field equals one of those values (OR within a condition, AND across conditions). A rule SHALL also hold **Always include** and **Always exclude** employee lists: an excluded person never matches, and an included person always matches unless also excluded. A rule with no condition values and no included people SHALL match nobody. Designation values SHALL be compared ignoring case and extra spaces.

#### Scenario: AND across fields
- **WHEN** a rule has Department = Factory and Category = Worker
- **THEN** it matches only employees who are in Factory and are Workers

#### Scenario: OR within a field
- **WHEN** a rule has Department = HR, L&D
- **THEN** it matches employees in either department

#### Scenario: Manual include and exclude
- **WHEN** a rule has Department = Sales, includes a Finance employee and excludes E1003 (Sales)
- **THEN** it matches every Sales employee except E1003, plus that Finance employee

#### Scenario: Empty rule
- **WHEN** a cluster has no conditions and no included people
- **THEN** it has 0 members

### Requirement: First match wins
Clusters SHALL be an ordered list. Every employee SHALL get at most one cluster, the first cluster in order whose rule matches. Assignment SHALL be recomputed from the current employee master and rules whenever either changes, with no yearly or per-cycle copy. Each member row SHALL show the later groups the person also matches.

#### Scenario: Order decides
- **WHEN** "Factory Supervisors" (Department = Factory, Designation = Manager) is above "Factory" (Department = Factory)
- **THEN** a Factory Manager's cluster is "Factory Supervisors", and their row notes "also matches Factory"

#### Scenario: Reorder changes assignment
- **WHEN** the admin moves "Factory" above "Factory Supervisors"
- **THEN** the Factory Manager's cluster becomes "Factory"

### Requirement: Manage levels and clusters
On the Clusters tab, the admin SHALL be able to add a cluster (name required, unique ignoring case and spaces), rename it, edit its rule, move it up or down, and delete it after confirming. Level names SHALL follow the same uniqueness rule. Designation levels SHALL be seeded from the master sheet. Clusters SHALL be seeded with the master sheet's 17 cluster departments, with department rules for the departments in the employee master. Clusters with no matching department start with an empty rule. **Reset to sample groups** SHALL restore both seeds after confirming. Changes SHALL survive a page reload.

#### Scenario: Seeds
- **WHEN** the admin opens Training Needs for the first time
- **THEN** Levels lists Upper, Mid, Low with the sheet's designations set, and Clusters lists the 17 sheet clusters, with Factory, Sales, Accounts & Finance, HR and IT having members

#### Scenario: Duplicate name
- **WHEN** the admin adds a level named " mid "
- **THEN** the save is refused with "A level with this name exists"

#### Scenario: Delete
- **WHEN** the admin deletes a cluster and confirms
- **THEN** its members move to the next matching cluster, or to Not assigned

### Requirement: Rule editor
Editing a cluster SHALL open an editor with: the name; a value picker per condition offering the values found in the employee master, plus any values already in the rule; and Always include / Always exclude pickers that search employees by name or ID. The editor SHALL show a live count and the list of employees the rule matches, before first-match ordering. Save SHALL apply the rule. Cancel SHALL discard changes.

#### Scenario: Live count
- **WHEN** the admin adds Category = Worker to a rule with Department = Factory
- **THEN** the count drops to the Factory workers before saving

### Requirement: Not assigned and attention
Each tab SHALL show a "Not assigned" entry with the count of employees who have no group in that list, and SHALL let the admin view them. The page hero SHALL show total employees, people with a level, people with a cluster, and people missing either. The attention panel SHALL list missing levels, missing clusters, and groups with 0 members. When nothing is missing, it SHALL say so.

#### Scenario: Unassigned listed
- **WHEN** Operator has no level
- **THEN** the Levels tab's Not assigned count includes every Operator, and the attention panel shows "N people without a level"

#### Scenario: All clear
- **WHEN** everyone has a level and a cluster and no group is empty
- **THEN** the attention panel says everyone is assigned
