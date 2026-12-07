## MODIFIED Requirements

### Requirement: Cycle setup
A Draft cycle SHALL hold:
- an appraisal period;
- an open date and a close date: the MDP window;
- a **training period** (From and To): the span in which the cycle's trainings run and its budget applies;
- a **budget total**;
- a minimum and maximum for each category (Soft Skills, IT Skills, Physio, Functional, Additional);
- the eligible businesses and levels;
- the supervisor deadline: **reminder days** (default 3) and **escalation days** (default 5). These are whole working days from 1 to 30, with the reminder before the escalation, and are editable while the cycle is Draft or Published.

**Defaults:**
- **Period:** the July–June year containing the date one month from today, so a cycle set up in June is for the coming year. While a cycle already has that period, the default moves forward one year at a time. The period SHALL be unique, ignoring case and extra spaces.
- **MDP window:** the open date defaults to 1 July and the close date to 31 July of the period's first year (doc annual calendar). When that close date has passed, the cycle SHALL default to open today and close 30 days later.
- **Training period:** 1 September of the period's first year to 30 June of its second. When that would start on or before the close date, it SHALL start the day after the close date and end 12 months later, less a day.
- **Rules:** Soft Skills 1–2, IT Skills 1–2, Physio 1–1, Functional 0–3 and Additional 0–2.

**Checks:**
- Every minimum and maximum SHALL be a whole number from 0 to 10, with the minimum not above the maximum.
- The close date SHALL NOT be before the open date.
- The training period SHALL start after the close date ("Training must start after the MDP window closes"), SHALL NOT end before it starts, and SHALL last at most 12 months ("The training period can be at most 12 months").
- The training period SHALL be editable only while the cycle is Draft.
- The budget total SHALL be a whole number of at least 0. It SHALL stay editable after publishing (see Training budget).

Eligible businesses and levels SHALL be ticked in divided rows with their headcounts; nothing ticked SHALL mean everyone. Changes SHALL be kept when the admin saves, and refused with a message next to the field when invalid.

A cycle stored before the training period existed SHALL be read as 1 September to 30 June of its period.

#### Scenario: Defaults
- **WHEN** a new cycle is created on 19 October 2026 while the sample 2026-2027 cycle exists
- **THEN** its period is 2027-2028, it opens 01-Jul-2027, closes 31-Jul-2027, trains from 01-Sep-2027 to 30-Jun-2028, and its rules are Soft Skills 1–2, IT Skills 1–2, Physio 1–1, Functional 0–3, Additional 0–2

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

#### Scenario: Training before the window closes
- **WHEN** the admin sets the training period to start 15 July while the MDP window closes 31 July
- **THEN** saving is refused with "Training must start after the MDP window closes"

#### Scenario: Training period too long
- **WHEN** the admin sets the training period from 01-Sep-2027 to 30-Sep-2028
- **THEN** saving is refused with "The training period can be at most 12 months"

#### Scenario: Eligibility
- **WHEN** the admin ticks the business Foods and the levels Mid and Junior
- **THEN** only employees of Foods at Mid or Junior can fill an MDP in this cycle

#### Scenario: Supervisor deadline
- **WHEN** the admin sets reminder days 2 and escalation days 4 on the published cycle
- **THEN** supervisors are reminded after 2 working days and MDPs escalate after 4; setting reminder 4 and escalation 4 is refused with "The reminder must come before the escalation"

### Requirement: Publish a cycle
Publishing SHALL be confirmed in place and SHALL turn a Draft cycle into Published, taking a snapshot of the live (published) course catalogue as the cycle's **offerings**. Every Type whose folders are all shown in the catalogue SHALL become one offering holding:
- its course and the course title;
- its category: Soft Skills, IT Skills or Physio when its subject has that name, otherwise Functional;
- the levels it is open to: the levels allowed along its folder path, where no limit means every level that exists at publish;
- for a Functional offering, the clusters it is open to: the clusters allowed along its path, where no limit means any cluster. It is still shown only to employees who have a cluster. Soft Skills, IT Skills and Physio offerings SHALL be open to every cluster, and to employees with no cluster, whatever cluster limits their folders carry.

A Type whose limits along the path leave no level, or no cluster, SHALL be left out. Later changes to the catalogue, levels or clusters SHALL NOT change a published cycle's offerings.

Publishing SHALL be refused:
- while another cycle is Published;
- when the rules are invalid;
- when the snapshot has no offerings;
- while no budget total is set ("Set the training budget").

Once Published, the period, training period, rules, eligibility and offerings SHALL be read-only. Only the close date (not before today), the supervisor deadline and the budget SHALL change.

#### Scenario: Offerings snapshot
- **WHEN** the admin publishes a cycle on the sample catalogue
- **THEN** it has 48 Common offerings (Soft Skills 32, IT Skills 12, Physio 4) and 74 Functional offerings, each Functional one open to its own cluster

#### Scenario: One course, several offerings
- **WHEN** the cycle is published
- **THEN** "Workplace Efficiency & Productivity Improvement" is one Soft Skills offering and four Functional offerings (Factory, Civil, HR, Security), all of the same course

#### Scenario: Hidden Type left out
- **WHEN** a Type has "Show in catalogue" off at publish
- **THEN** the cycle has no offering for it

#### Scenario: Catalogue changes later
- **WHEN** a Type is renamed or deleted after the cycle is published
- **THEN** the cycle's offerings and the MDPs that chose it keep the title and place they had at publish

#### Scenario: Another cycle open
- **WHEN** the admin publishes 2027-2028 while 2026-2027 is Published
- **THEN** publishing is refused with "2026-2027 is still published"

#### Scenario: No budget
- **WHEN** the admin publishes a cycle with no budget total
- **THEN** publishing is refused with "Set the training budget"

#### Scenario: Locked after publish
- **WHEN** the admin opens a Published cycle
- **THEN** the rules, eligibility, offerings and training period are shown read-only, and the close date, supervisor deadline and budget can be changed
