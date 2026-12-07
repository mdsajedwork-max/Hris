## MODIFIED Requirements

### Requirement: E-learning course fields
An e-learning course SHALL capture:
- title, required;
- code, auto-generated as `CRS-<yyyy>-<nnn>` and editable, unique;
- short description, required, at most 200 characters;
- long description;
- banner image, optional, preview only;
- category, required; sub-category, which must belong to the chosen category; and type, required, which must belong to the chosen sub-category;
- duration in hours, more than 0;
- language;
- difficulty (Beginner, Intermediate, Advanced);
- serial number;
- Mandatory or Optional;
- flags: certificate required, feedback mandatory, pre-assessment required, final assessment required;
- visibility: Public, Selected Organizations (at least one chosen), or Private (exactly one organization);
- a notification email template with subject and body, pre-filled from a default.

#### Scenario: Duplicate code rejected
- **WHEN** the user edits the code to one that another training already uses
- **THEN** the field shows "Code already in use" and saving is blocked

#### Scenario: Sub-category follows category
- **WHEN** the user changes the category
- **THEN** the sub-category and type are cleared, and only sub-categories of the new category are offered

#### Scenario: Type follows sub-category
- **WHEN** the user changes the sub-category
- **THEN** the type is cleared, and only active types of the new sub-category are offered

#### Scenario: Type required
- **WHEN** the user tries to complete the step without a type
- **THEN** the Type field shows "Choose a type of this sub-category" and the step cannot be completed

#### Scenario: Sub-category with no types
- **WHEN** the chosen sub-category has no active type
- **THEN** the Type field is disabled and says to add a type in the Course & training lister first

#### Scenario: Selected-organization visibility
- **WHEN** visibility is Selected Organizations and no organization is chosen
- **THEN** the step cannot be completed

### Requirement: Instructor-led training fields and session plan
An instructor-led training SHALL capture:
- name;
- category, sub-category, and type, required, which must belong to the chosen sub-category;
- training type (In-house or Public);
- target audience;
- number of sessions, at least 1;
- session duration in hours, more than 0;
- certification type (Certified or Non-certified);
- a "What you will learn" description;
- Mandatory or Optional.

It SHALL also hold a session plan with one row per planned session. Each row has a date, a start time, a venue or link, and a facilitator. Only active facilitators can be chosen.

#### Scenario: Type required
- **WHEN** the user tries to complete the step without a type
- **THEN** the Type field shows "Choose a type of this sub-category" and the step cannot be completed

#### Scenario: Session rows follow the session count
- **WHEN** the user sets the number of sessions to N
- **THEN** the session plan shows N rows, keeping rows already entered

#### Scenario: Total hours are derived
- **WHEN** session count and duration are set
- **THEN** the summary shows total training hours = sessions times duration

#### Scenario: Submitting needs a facilitator per session
- **WHEN** the user submits for review and any session has no date or no facilitator
- **THEN** submission is blocked and the empty rows are marked
- **AND** "Save as draft" is still allowed
