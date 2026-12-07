## MODIFIED Requirements

### Requirement: TNA Cycles page
The L&D Manage menu SHALL have a **TNA Cycles** item just before Training Needs. Only the L&D Admin SHALL open it; a trainer SHALL get the no-access message. The page SHALL list the cycles, newest period first, each with its period, open and close dates, status (Draft, Published or Closed), number of offerings once published, and how many eligible employees have submitted an MDP. **New cycle** SHALL create a Draft cycle and open it.

#### Scenario: Admin opens the page
- **WHEN** the L&D Admin opens TNA Cycles
- **THEN** the cycles are listed with period, dates, status, offerings and submitted count, and "New cycle" is offered

#### Scenario: Trainer is refused
- **WHEN** a trainer opens the TNA Cycles address
- **THEN** the page says they don't have access, and TNA Cycles is not in their menu

#### Scenario: New cycle
- **WHEN** the admin clicks "New cycle"
- **THEN** a Draft cycle opens in its editor with the default period, dates and rules filled in

### Requirement: Delete a draft cycle
The admin SHALL be able to delete a Draft cycle, confirmed in place and placed apart from Save and Publish. Published and Closed cycles SHALL NOT be deleted. Closing a cycle is covered by HR consolidation (Close a cycle).

#### Scenario: Published cycle
- **WHEN** the admin opens a Published cycle
- **THEN** no delete action is offered

#### Scenario: Delete a draft
- **WHEN** the admin deletes a Draft cycle and confirms
- **THEN** it is gone from the list
