## MODIFIED Requirements

### Requirement: MDP lines and snapshot
Each chosen offering SHALL be one line of the MDP holding its category and course, and each Additional training SHALL be one line holding its title, In-house or External and justification. Every line SHALL record its source (Self; Supervisor for lines a supervisor added, replaced or nominated; HR for an MDP HR added on behalf) and its status (Proposed, Supervisor Approved, Rejected, HR Approved, Deferred, Scheduled when placed in a batch, Enrolled once in a published training, Completed once its person completes that training, or No-show when the training ended without them completing) with any reason. On submit the MDP SHALL record the employee's designation, level, department, cluster, business, location, official email, mobile, qualification and supervisor (with whether it was entered by hand), and who submitted it and when. Later changes to the employee master, levels or clusters SHALL NOT change a submitted MDP; the record SHALL be refreshed only when it is submitted again. The record SHALL NOT change anyone's live level or cluster.

#### Scenario: Snapshot
- **WHEN** an employee's designation changes after they submitted
- **THEN** their submitted MDP still shows the designation and level they had at submit

#### Scenario: Line source and status
- **WHEN** an employee submits three trainings
- **THEN** each is a line with source Self and status Proposed

#### Scenario: Supervisor line
- **WHEN** the supervisor adds a course
- **THEN** it is a line with source Supervisor and status Supervisor Approved

#### Scenario: HR line
- **WHEN** HR adds an MDP on behalf of an employee
- **THEN** its lines have source HR and status Proposed

#### Scenario: Scheduled and enrolled
- **WHEN** HR places a line in a batch, and later publishes the batch's training with that person in it
- **THEN** the line shows Scheduled, then Enrolled, in My MDP

#### Scenario: Completed
- **WHEN** the person completes the batch's training
- **THEN** the line shows Completed in My MDP
