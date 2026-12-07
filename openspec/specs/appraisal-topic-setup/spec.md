# appraisal-topic-setup Specification

## Purpose
TBD - created by archiving change appraisal-admin-setup-and-layout. Update Purpose after archive.

## Requirements

### Requirement: Topic templates

During Setup, HR SHALL be able to create, edit and delete topic templates. A template has a name and one or more topics, each with a title, description and whole-number weight. A template SHALL NOT be saved unless every topic has a title and the weights total exactly 100%.

#### Scenario: Weights not 100%
- **WHEN** HR saves a template whose weights total 90%
- **THEN** saving is blocked and the total is flagged ("90% of 100%")

#### Scenario: Seeded templates
- **WHEN** HR opens Setup in the demo
- **THEN** templates "Executive" (5 topics) and "HR Manager" (6 topics) are listed

### Requirement: Assign topics

During Setup, HR SHALL be able to assign a template to each employee individually, or bulk-assign a template to all employees with a given designation or department. The assignment list SHALL show each employee's template, topic count and weight total.

#### Scenario: Bulk by department
- **WHEN** HR bulk-assigns "Executive" to department "Human Resources"
- **THEN** every employee in that department gets the Executive topics

#### Scenario: Individual assignment
- **WHEN** HR picks "HR Manager" for Tanvir Ahmed
- **THEN** Tanvir's topics are the HR Manager template topics

### Requirement: Individual adjustment

During Setup, HR SHALL be able to edit one employee's topics (add, remove, edit title/description/weight). The employee SHALL then be marked "Customised". Weights SHALL total 100% to save.

#### Scenario: Customise
- **WHEN** HR changes the weight of one topic for Nusrat and rebalances to 100%
- **THEN** Nusrat's topics are saved and marked "Customised"

### Requirement: Template changes propagate

Saving changes to a template SHALL update the topics of employees assigned to it, except employees marked Customised.

#### Scenario: Customised kept
- **WHEN** HR edits the Executive template while Nusrat is Customised and Rakib is not
- **THEN** Rakib's topics update and Nusrat's stay as they are

### Requirement: Launch gate

Launch cycle SHALL be blocked until every employee in the cycle has at least one topic and weights totalling 100%. The blocker SHALL list the employees still missing valid topics.

#### Scenario: Missing topics
- **WHEN** Sadia has no topics assigned and HR tries to launch
- **THEN** Launch is disabled and Sadia is listed as missing topics

### Requirement: Topic lock after Setup

After Setup, templates and assignments SHALL be read-only; topics SHALL change only through approved topic change requests.

#### Scenario: Locked
- **WHEN** the cycle is in Topic Review
- **THEN** template and assignment editing controls are not shown
