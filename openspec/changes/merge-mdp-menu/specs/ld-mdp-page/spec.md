## Purpose

Gives each person one MDP menu item for their own Management Development Plan and, for supervisors and heads, the plans of their team, in the same tabbed style as Courses & Trainings.

## ADDED Requirements

### Requirement: One MDP menu item
The Learn menu SHALL list one item, MDP, at `/learning-development/learn/mdp`, and SHALL NOT list My MDP or Team MDPs.

#### Scenario: Menu
- **WHEN** an employee opens the Learn panel
- **THEN** the menu shows MDP and does not show My MDP or Team MDPs

### Requirement: Mine and Team tabs
The MDP page SHALL show pill tabs in the Courses & Trainings style: Mine (`?tab` absent) with the person's own MDPs and the Start or Continue action, and Team (`?tab=team`) with the team's MDPs, bulk approve, nominations and delivery follow-up. The Team tab SHALL show only when the acting person supervises anyone or has MDPs escalated to them, and SHALL carry the count of MDPs waiting for them. A person who is not a supervisor SHALL see only the Mine content, with no tab row.

#### Scenario: Supervisor sees both tabs
- **WHEN** a supervisor opens the MDP page
- **THEN** Mine and Team tabs show, Team with its waiting count

#### Scenario: Non-supervisor
- **WHEN** a person who supervises no one opens the MDP page
- **THEN** only their own MDP content shows and there is no Team tab

#### Scenario: Team tab by link
- **WHEN** a non-supervisor opens `?tab=team`
- **THEN** the Mine content shows

### Requirement: No side panel
The MDP page SHALL NOT show the "What to do" or "Needs you" side panel on either tab; content SHALL take the full width under the hero. Messages that said the person cannot start an MDP (no cycle open, not yet open, closed, not in this cycle, designation unmapped) SHALL show as a plain message in the Mine tab body.

#### Scenario: Layout
- **WHEN** a person opens either tab
- **THEN** no side panel is shown

#### Scenario: No cycle open
- **WHEN** no TNA cycle is published and the person opens Mine
- **THEN** a message says no cycle is open

### Requirement: Old links keep working
`/learning-development/learn/team` SHALL redirect to `/learning-development/learn/mdp?tab=team`, keeping `case` and `cycle` parameters. `?case=<id>` on the MDP page SHALL open that MDP: under Mine when it is the person's own, otherwise under Team.

#### Scenario: Old Team MDPs address
- **WHEN** a supervisor opens `/learning-development/learn/team?case=abc`
- **THEN** the MDP page opens on the Team tab with that review open
