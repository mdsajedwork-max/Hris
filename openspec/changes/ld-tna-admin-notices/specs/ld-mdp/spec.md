## MODIFIED Requirements

### Requirement: Open cycle reminder
While a cycle is open for the acting person and their MDP for it is not submitted:
- **Dashboard item:** the Learn Dashboard SHALL show an attention item "<period> TNA is open until <close date>" that opens My MDP.
- **Banner:** every Learn page SHALL show a slim banner with the same message and an **Open My MDP** link. The banner can be dismissed for the rest of the day.
- **Countdown:** within 7 days of the close date, the item and the banner SHALL turn urgent and count down ("3 days left to submit your MDP"). They SHALL do so at 7, 3 and 1 days left and stay urgent in between.

#### Scenario: Reminder
- **WHEN** an eligible employee with no submitted 2026-2027 MDP opens the Learn Dashboard during the cycle
- **THEN** it shows "2026-2027 TNA is open until 18-Nov-2026" linking to My MDP, and the banner shows on the Learn pages

#### Scenario: Done
- **WHEN** the employee has submitted their MDP
- **THEN** neither the reminder nor the banner is shown

#### Scenario: Countdown
- **WHEN** the close date is 3 days away and the employee hasn't submitted
- **THEN** the banner and the dashboard item say "3 days left to submit your MDP" in the urgent style

## ADDED Requirements

### Requirement: Decision notices
The employee's Learn Dashboard SHALL tell them when something happened to their MDP since they last opened it:
- "Your MDP was returned: <comment>";
- "<n> trainings approved by your supervisor";
- "<n> rejected by your supervisor";
- "Your MDP was approved by HR".

Each notice SHALL open the MDP. Opening the MDP SHALL clear its notices.

#### Scenario: Supervisor decided
- **WHEN** the supervisor approves 3 trainings, rejects 1 and sends the MDP to HR
- **THEN** the employee's dashboard shows "3 trainings approved by your supervisor" and "1 rejected by your supervisor" until they open the MDP

#### Scenario: Returned
- **WHEN** HR returns the MDP with "Add one IT course"
- **THEN** the employee's dashboard shows "Your MDP was returned: Add one IT course"

### Requirement: Deferred from the last cycle
When a person's MDP is open for editing in a cycle, and they had trainings Deferred in the previous closed cycle, the MDP SHALL list them as "Deferred last cycle", each with its reason. Each SHALL offer **Add** when its course is still offered to them in this cycle and not chosen yet. Adding SHALL make a normal line in its category (source Self), subject to the usual limits.

#### Scenario: Carried over
- **WHEN** an employee's Excel Essentials was deferred "Below minimum batch size" in 2025-2026 and they open their 2026-2027 MDP
- **THEN** it lists Excel Essentials under Deferred last cycle with Add, and adding it puts it under IT Skills
