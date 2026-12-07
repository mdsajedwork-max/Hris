# appraisal-admin-layout Specification

## Purpose
TBD - created by archiving change appraisal-admin-setup-and-layout. Update Purpose after archive.

## Requirements

### Requirement: Two admin workspaces

Appraisal Admin SHALL have two top tabs, Dashboard and Manage cycle, selectable and kept in the URL. The shared horizontal stage tracker SHALL NOT be shown on Appraisal Admin; it SHALL remain on My Appraisal and Team Appraisals.

#### Scenario: Default tab
- **WHEN** HR opens `/appraisal/admin`
- **THEN** the Dashboard tab is shown and no horizontal stage tracker appears above it

### Requirement: Dashboard

Dashboard SHALL show progress KPIs, pending items by supervisor with Send reminder, and — from Calculation onward — the grade distribution and a read-only results table. Before Calculation it SHALL show a "No results yet" state in place of results.

#### Scenario: Before calculation
- **WHEN** the cycle is in Self-Rating
- **THEN** the Dashboard shows KPIs and pending items, and results show "No results yet — available from Calculation"

#### Scenario: From calculation
- **WHEN** the cycle is in Calculation
- **THEN** the results table and grade distribution are shown

### Requirement: Manage cycle stepper

Manage cycle SHALL show a vertical stepper of the 8 stages. The current stage SHALL be selected by default. Selecting a stage SHALL show only that stage's work: Setup (cycle details read-only, templates, assignments), Topic Review (request queue), Self-Rating and Supervisor Rating (progress and pending with reminders), Calculation (Corp scores and results preview), Result Published and Dispute Window (concern status), Closed (summary). Past stages SHALL be read-only; future stages SHALL show "Opens on <date>".

#### Scenario: Future step
- **WHEN** the cycle is in Setup and HR selects Calculation
- **THEN** the step shows "Opens on 01-Jan-2027" and no editable controls

#### Scenario: Completion action
- **WHEN** the current stage is Topic Review
- **THEN** the Topic Review step ends with "Lock topics", which after confirmation moves the cycle to Self-Rating

### Requirement: Stage-scoped completion actions

Each current step SHALL end with its completion action (Launch cycle, Lock topics, Close self-rating, Start calculation, Publish results, Open dispute window, Close cycle) with confirmation. There SHALL be no separate stage control elsewhere.

#### Scenario: Publish from Calculation
- **WHEN** HR confirms "Publish results" in the Calculation step
- **THEN** the cycle moves to Result Published
