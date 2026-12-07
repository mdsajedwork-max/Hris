## MODIFIED Requirements

### Requirement: Designation levels
Levels SHALL be an ordered list, seeded Top, Mid and Junior as in the TNA master sheet. A level SHALL belong to a designation, not to an employee: each designation has at most one level, and an employee's level SHALL be the level of their designation, compared ignoring case and extra spaces. The Levels tab SHALL list every designation in the employee master, plus designations added by the admin that nobody holds yet (seeded with the master sheet's 32 designations), with headcount and a level select. Unassigned designations SHALL be listed first; a designation that is not in the master sheet starts unassigned, as the master sheet's Unmapped queue. The admin SHALL be able to add, rename, reorder and delete levels; deleting a level SHALL leave its designations unassigned after confirming. The admin SHALL be able to add a designation (unique, ignoring case and spaces) and remove one that nobody holds.

#### Scenario: Employee takes designation level
- **WHEN** Manager is set to Mid
- **THEN** every employee with designation Manager is at level Mid

#### Scenario: Unassigned designation
- **WHEN** Operator has no level (it is not in the master sheet)
- **THEN** Operator is listed first as Unassigned, and every Operator counts as without a level

#### Scenario: Delete a level
- **WHEN** the admin deletes Mid and confirms
- **THEN** Manager and the other Mid designations become unassigned

### Requirement: Manage levels and clusters
On the Clusters tab, the admin SHALL be able to add a cluster (name required, unique ignoring case and spaces), rename it, edit its rule, move it up or down, and delete it after confirming. Level names SHALL follow the same uniqueness rule. Designation levels SHALL be seeded from the master sheet: its 32 designations under Top, Mid and Junior. Clusters SHALL be seeded with the master sheet's 17 cluster departments, each with a department rule for the employee master's departments that map to it. Clusters with no matching department start with an empty rule. **Reset to sample groups** SHALL restore both seeds after confirming. Changes SHALL survive a page reload.

#### Scenario: Seeds
- **WHEN** the admin opens Training Needs for the first time
- **THEN** Levels lists Top, Mid and Junior with the sheet's 32 designations set, and Clusters lists the 17 sheet cluster departments, with Factory, Sales, Accounts & Finance, HR and IT having members

#### Scenario: Employee master names
- **WHEN** the levels are worked out for the sample employees
- **THEN** the heads' designations use the master sheet's names (General Manager, Deputy General Manager, Assistant General Manager, Director, CFO, National Sales Manager) and are at Top, and only Operators are without a level

#### Scenario: Duplicate name
- **WHEN** the admin adds a level named " mid "
- **THEN** the save is refused with "A level with this name exists"

#### Scenario: Delete
- **WHEN** the admin deletes a cluster and confirms
- **THEN** its members move to the next matching cluster, or to Not assigned
