## Purpose

Lets HR run a Training Needs Analysis cycle: set its period, dates, category limits and who takes part, check the master data, and publish a fixed list of offerings that employees choose from in their MDP.

## ADDED Requirements

### Requirement: TNA Cycles page
The L&D Manage menu SHALL have a **TNA Cycles** item just before Training Needs. Only the L&D Admin SHALL open it; a trainer SHALL get the no-access message. The page SHALL list the cycles, newest period first, each with its period, open and close dates, status (Draft or Published), number of offerings once published, and how many eligible employees have submitted an MDP. **New cycle** SHALL create a Draft cycle and open it.

#### Scenario: Admin opens the page
- **WHEN** the L&D Admin opens TNA Cycles
- **THEN** the cycles are listed with period, dates, status, offerings and submitted count, and "New cycle" is offered

#### Scenario: Trainer is refused
- **WHEN** a trainer opens the TNA Cycles address
- **THEN** the page says they don't have access, and TNA Cycles is not in their menu

#### Scenario: New cycle
- **WHEN** the admin clicks "New cycle"
- **THEN** a Draft cycle opens in its editor with the default period, dates and rules filled in

### Requirement: Cycle setup
A Draft cycle SHALL hold an appraisal period, an open date, a close date, a minimum and maximum for each category (Soft Skills, IT Skills, Physio, Functional, Additional), and the eligible businesses and levels. The period SHALL default to the July–June year containing the date one month from today (so a cycle set up in June is for the coming year), moved forward one year at a time while a cycle already has that period; it SHALL be unique, ignoring case and extra spaces. The open date SHALL default to 1 July and the close date to 31 July of the period's first year (doc annual calendar); when that close date has passed, the cycle SHALL default to open today and close 30 days later. The rules SHALL default to Soft Skills 1–2, IT Skills 1–2, Physio 1–1, Functional 0–3 and Additional 0–2. Every minimum and maximum SHALL be a whole number from 0 to 10 with the minimum not above the maximum. The close date SHALL NOT be before the open date. Eligible businesses and levels SHALL be ticked in divided rows with their headcounts; nothing ticked SHALL mean everyone. Changes SHALL be kept when the admin saves, and refused with a message next to the field when invalid.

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

### Requirement: Pre-check
The cycle editor SHALL list problems found among the cycle's eligible employees and in the catalogue. On the cycle list, the attention panel and the stats SHALL use the Published cycle or, when none is Published, everyone and the live catalogue. The problems are:
- designations with no level, with headcount (these employees can't fill an MDP), linking to the Levels tab;
- employees with no supervisor in the employee master (they will enter one by hand);
- employees with no cluster (they will see Common Training only), linking to the Clusters tab;
- course-lister changes not published yet (they won't be in the cycle);
- Functional subjects with no cluster limit (offered to every cluster);
- cluster limits on Common Training folders (ignored in a cycle, because Common Training is offered by level only);
- any level, or level and cluster, that has fewer offerings in a category than the category's minimum (those employees could never submit).

People with no level SHALL be counted even when the cycle limits levels. The pre-check SHALL inform; it SHALL NOT block publishing.

#### Scenario: Sample pre-check
- **WHEN** the admin opens a new cycle with everyone eligible on the sample data
- **THEN** the pre-check lists Operator (no level) with 8 people, the six department heads with no supervisor, and no one without a cluster

#### Scenario: Unpublished catalogue edits
- **WHEN** the course lister has changes not published
- **THEN** the pre-check says they won't be part of the cycle until published, before the cycle is published

#### Scenario: Not enough to choose from
- **WHEN** Physio requires 1 and no Physio offering is open to Top
- **THEN** the pre-check says Top employees can't meet the Physio minimum

### Requirement: Publish a cycle
Publishing SHALL be confirmed in place and SHALL turn a Draft cycle into Published, taking a snapshot of the live (published) course catalogue as the cycle's **offerings**. Every Type whose folders are all shown in the catalogue SHALL become one offering holding:
- its course and the course title;
- its category: Soft Skills, IT Skills or Physio when its subject has that name, otherwise Functional;
- the levels it is open to: the levels allowed along its folder path, where no limit means every level that exists at publish;
- for a Functional offering, the clusters it is open to: the clusters allowed along its path, where no limit means any cluster (it is still shown only to employees who have a cluster). Soft Skills, IT Skills and Physio offerings SHALL be open to every cluster, and to employees with no cluster, whatever cluster limits their folders carry.

A Type whose limits along the path leave no level, or no cluster, SHALL be left out. Later changes to the catalogue, levels or clusters SHALL NOT change a published cycle's offerings. Publishing SHALL be refused while another cycle is Published, when the rules are invalid, or when the snapshot has no offerings. Once Published, the period, rules, eligibility and offerings SHALL be read-only and only the close date SHALL change (not before today).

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

#### Scenario: Locked after publish
- **WHEN** the admin opens a Published cycle
- **THEN** the rules, eligibility and offerings are shown read-only, and only the close date can be changed

### Requirement: Delete a draft cycle
The admin SHALL be able to delete a Draft cycle, confirmed in place and placed apart from Save and Publish. A Published cycle SHALL NOT be deleted. Closing a cycle is part of HR consolidation and comes after approvals (doc §3 S3, P4); until then, the close date ends employee changes.

#### Scenario: Published cycle
- **WHEN** the admin opens a Published cycle
- **THEN** no delete action is offered

#### Scenario: Delete a draft
- **WHEN** the admin deletes a Draft cycle and confirms
- **THEN** it is gone from the list

### Requirement: Open window
A cycle SHALL be open for MDPs only while it is Published and today is between its open and close dates, inclusive. Before the open date employees SHALL see when it opens; after the close date employees SHALL only view their MDPs.

#### Scenario: Before opening
- **WHEN** an employee opens My MDP before the cycle's open date
- **THEN** they see "2026-2027 opens on <date>" and can't start an MDP yet

#### Scenario: After closing date
- **WHEN** the close date has passed
- **THEN** employees can view but not edit or submit, with "MDP submission is closed for 2026-2027"

### Requirement: Sample cycle
On first load, and after the dev simulator's reset, there SHALL be one Published cycle for the July–June period containing today, open from 7 days before today to 30 days after, with the default rules, everyone eligible, and offerings from the sample catalogue. Saved cycles SHALL survive a page reload.

#### Scenario: Sample data
- **WHEN** the app is opened for the first time
- **THEN** TNA Cycles lists one Published cycle, open today, with its offerings
