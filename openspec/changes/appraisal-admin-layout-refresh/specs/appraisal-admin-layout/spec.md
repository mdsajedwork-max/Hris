## MODIFIED Requirements

### Requirement: Dashboard

Dashboard SHALL show a status strip (cycle name, current stage, days left in the stage, and a button that opens the current step in Manage cycle), compact progress KPIs, a single "Needs attention" list, and a progress panel. The Needs attention list SHALL merge pending topic change requests, employees who are behind (grouped by supervisor, with a Send reminder action) and open concerns, each with its own action. Before Calculation the progress panel SHALL show a progress funnel (topics confirmed, self-ratings submitted, supervisor ratings submitted); from Calculation onward it SHALL show the grade distribution. The results table SHALL be shown only from Calculation onward and SHALL NOT be rendered before it.

#### Scenario: Status strip action
- **WHEN** the cycle is in Self-Rating
- **THEN** the strip shows "Self-Rating", the days left, and a button that opens the Self-Rating step in Manage cycle

#### Scenario: Merged attention list
- **WHEN** there is 1 pending topic request, 1 employee without a self-rating and 1 open concern
- **THEN** the Needs attention list shows 3 items, each with its own action

#### Scenario: Nothing pending
- **WHEN** no item needs attention
- **THEN** the list shows an "All clear" message

#### Scenario: Funnel before calculation
- **WHEN** the cycle is in Self-Rating
- **THEN** the progress panel shows the funnel and no results table is rendered

#### Scenario: Distribution from calculation
- **WHEN** the cycle is in Calculation
- **THEN** the progress panel shows the grade distribution and the results table is shown

### Requirement: Manage cycle stepper

Manage cycle SHALL show a compact vertical stepper of the 8 stages that takes no more than about a quarter of the width, with the current stage selected by default. Selecting a stage SHALL show only that stage's work. Steps with more than one job SHALL use sub-tabs showing one view at a time: Setup → Assign topics (default), Templates, Cycle details; Calculation → Corp scores, Preview. Each view SHALL be a single card without nested cards. Past stages SHALL be read-only with a short summary; future stages SHALL show "Opens on <date>".

#### Scenario: Setup default view
- **WHEN** HR opens the Setup step
- **THEN** the Assign topics sub-tab is active and Templates and Cycle details are one click away

#### Scenario: One view at a time
- **WHEN** HR selects the Templates sub-tab
- **THEN** only the template view is shown and the assignment table is not rendered

#### Scenario: Future step
- **WHEN** the cycle is in Setup and HR selects Calculation
- **THEN** the step shows "Opens on 01-Jan-2027" and no editable controls

### Requirement: Sticky step action bar

The current step SHALL show a bar at the top of its panel, kept visible while scrolling, containing the stage name, the step's completion action (Launch cycle, Lock topics, Close self-rating, Start calculation, Publish results, Open dispute window, Close cycle, with confirmation) and a readiness checklist of what is done and what blocks completion. There SHALL be no separate stage control elsewhere.

#### Scenario: Launch blocked
- **WHEN** the cycle is in Setup and one employee has no valid topics
- **THEN** the bar shows Launch cycle disabled and the checklist names the employee as missing topics

#### Scenario: Bar stays visible
- **WHEN** HR scrolls down the assignment table
- **THEN** the action bar remains visible at the top of the panel

## REMOVED Requirements

### Requirement: Stage-scoped completion actions
**Reason**: Superseded by the sticky step action bar, which keeps the completion action visible with its readiness checklist.
**Migration**: Use the action bar on the current step.
