## MODIFIED Requirements

### Requirement: Cycle setup
A Draft cycle SHALL hold an appraisal period, an open date, a close date, a minimum and maximum for each category (Soft Skills, IT Skills, Physio, Functional, Additional), the eligible businesses and levels, and the supervisor deadline: **reminder days** (default 3) and **escalation days** (default 5), whole working days from 1 to 30 with the reminder before the escalation, editable while the cycle is Draft or Published. The period SHALL default to the July–June year containing the date one month from today (so a cycle set up in June is for the coming year), moved forward one year at a time while a cycle already has that period; it SHALL be unique, ignoring case and extra spaces. The open date SHALL default to 1 July and the close date to 31 July of the period's first year (doc annual calendar); when that close date has passed, the cycle SHALL default to open today and close 30 days later. The rules SHALL default to Soft Skills 1–2, IT Skills 1–2, Physio 1–1, Functional 0–3 and Additional 0–2. Every minimum and maximum SHALL be a whole number from 0 to 10 with the minimum not above the maximum. The close date SHALL NOT be before the open date. Eligible businesses and levels SHALL be ticked in divided rows with their headcounts; nothing ticked SHALL mean everyone. Changes SHALL be kept when the admin saves, and refused with a message next to the field when invalid.

#### Scenario: Defaults
- **WHEN** a new cycle is created on 19 October 2026 while the sample 2026-2027 cycle exists
- **THEN** its period is 2027-2028, it opens 01-Jul-2027 and closes 31-Jul-2027, and its rules are Soft Skills 1–2, IT Skills 1–2, Physio 1–1, Functional 0–3, Additional 0–2

#### Scenario: Set up in June
- **WHEN** a new cycle is created on 10 June 2027 and no 2027-2028 cycle exists
- **THEN** its period is 2027-2028

#### Scenario: Duplicate period
- **WHEN** the admin names a cycle " 2026-2027 " while a cycle 2026-2027 exists
- **THEN** saving is refused with "A cycle for this period exists"

#### Scenario: Invalid rule
- **WHEN** the admin sets Functional minimum 4 and maximum 3
- **THEN** saving is refused with "The minimum can't be above the maximum"

#### Scenario: Close before open
- **WHEN** the close date is before the open date
- **THEN** saving is refused with "The close date can't be before the open date"

#### Scenario: Eligibility
- **WHEN** the admin ticks the business Foods and the levels Mid and Junior
- **THEN** only employees of Foods at Mid or Junior can fill an MDP in this cycle

#### Scenario: Supervisor deadline
- **WHEN** the admin sets reminder days 2 and escalation days 4 on the published cycle
- **THEN** supervisors are reminded after 2 working days and MDPs escalate after 4; setting reminder 4 and escalation 4 is refused with "The reminder must come before the escalation"
