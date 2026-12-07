## ADDED Requirements

### Requirement: Course records
Every Type in the catalogue SHALL be a placement of one course record. A course SHALL hold its title, in-house or external, competency type (Soft Skills, IT Skills, Physio or Functional), duration in hours and cost per head. One course MAY be placed in several Types (for example in Soft Skills and in a Functional cluster); each placement keeps its own audience and show-in-catalogue setting. Course changes SHALL go through the catalogue draft like every other folder change.

#### Scenario: Add a Type with a new title
- **WHEN** the admin adds a Type whose title matches no course (ignoring case and extra spaces)
- **THEN** a new course with that title is created, with competency type from the Type's category, and the Type is placed on it

#### Scenario: Add a Type with an existing title
- **WHEN** the admin adds a Type whose title matches an existing course
- **THEN** the Type is placed on that course, and no second course is created

#### Scenario: Rename renames the course
- **WHEN** the admin renames a Type
- **THEN** the course and every placement of it take the new name; the rename is refused when another course already has that name

#### Scenario: Delete a placement
- **WHEN** the admin deletes a Type that holds no courses or trainings
- **THEN** that placement is removed; the course stays while other placements remain, and is removed with its last placement

#### Scenario: Import places courses
- **WHEN** a CSV import names a Type whose title matches an existing course
- **THEN** the imported Type is placed on that course

#### Scenario: Older data
- **WHEN** training data saved before course records is loaded
- **THEN** it is replaced by the new sample catalogue, as with earlier sample data changes

### Requirement: Course details
A Type's edit panel SHALL show the course it places and let the admin edit the course's details.

#### Scenario: Course section
- **WHEN** a Type's panel is open
- **THEN** a Course section shows the course title, in-house or external, competency type, duration and cost per head, and lists the other places the course is placed

#### Scenario: Edit details
- **WHEN** the admin changes in-house or external, duration or cost per head and saves
- **THEN** the course is updated in the draft for every placement, and the change list shows "Course details changed: <title>"

### Requirement: Sample catalogue follows the TNA master sheet
The sample catalogue SHALL follow the TNA master sheet (Appendix A of the TNA workflow plan): Common Training and Functional Training, with the sheet's titles and their levels and clusters.

#### Scenario: Common Training
- **WHEN** the catalogue is first loaded
- **THEN** Common Training has the Subjects Soft Skills (32 titles), IT Skills (12) and Physio (4), each title a Type whose Who can see lists the levels the sheet ticks for it (no limit when all three are ticked)

#### Scenario: Functional Training
- **WHEN** the catalogue is first loaded
- **THEN** Functional Training has one Subject per cluster department, limited to that cluster, holding the sheet's titles for that cluster with their levels

#### Scenario: One course for a repeated title
- **WHEN** a title appears in several places in the sheet (for example Workplace Efficiency & Productivity Improvement)
- **THEN** each place is a Type, and all of them are placements of one course

#### Scenario: Sample trainings kept
- **WHEN** the new catalogue loads
- **THEN** the sample trainings keep their IDs, progress, attendance and certificates, and each sits in a Type of the new catalogue under the title of that Type's course
