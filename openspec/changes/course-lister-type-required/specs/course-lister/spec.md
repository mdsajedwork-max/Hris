## MODIFIED Requirements

### Requirement: Assign and move items
Admins SHALL be able to add existing courses and trainings to a Type, and move them to another Type, from the folder's edit panel, with each item in exactly one Type. A Subject SHALL hold types, not courses. These placements SHALL be made in the catalogue draft and applied to the courses only when the draft is published.

#### Scenario: Add courses to a Type
- **WHEN** the admin picks courses or trainings through "Add courses or trainings" on a Type folder
- **THEN** those items appear in that Type on the map and in the panel

#### Scenario: Subject panel
- **WHEN** the admin opens a Subject
- **THEN** the panel shows its types with "Add type" and offers no way to add courses or trainings to the Subject itself

#### Scenario: Move
- **WHEN** the admin clicks Move on a course, searches for a Type by name and picks it
- **THEN** the course leaves the old folder and appears in the new Type on the map

#### Scenario: Move search
- **WHEN** the admin types in the Move dialog's search
- **THEN** only Types whose name or path matches are listed, each shown with its path, and the course's current Type is marked

#### Scenario: No remove from a Type
- **WHEN** a course is in a Type
- **THEN** the panel offers Move but no Remove, so a course is never left without a Type

#### Scenario: Placement goes live on publish
- **WHEN** a course has been moved in the draft and the draft is published
- **THEN** the course's category, subject and type are set from its Type in the draft

#### Scenario: Import into Types only
- **WHEN** an imported CSV row has a course or training code but no type
- **THEN** the row is reported as needing a type and is not applied

### Requirement: Nothing is lost
Courses and trainings that sit directly in a Subject, with no Type, SHALL stay visible in the lister and be flagged so HR can move them into a Type. They SHALL NOT be moved automatically.

#### Scenario: Subject-level courses
- **WHEN** a training has a category and subject but no type
- **THEN** it is listed in its Subject's panel under "Not in a type" with a Move button, and in the "Folders + courses" view it is marked "Not in a type"

#### Scenario: Older data
- **WHEN** training data saved before this change is loaded
- **THEN** every course keeps its category, subject and type, and those without a type are flagged as not in a type

### Requirement: Review before publishing
The Course & training lister SHALL show checks on the catalogue it displays and, before publishing, the list of changes since the last publish.

#### Scenario: Check bar
- **WHEN** the Course & training lister is shown
- **THEN** a check bar shows the number of courses in no folder, courses not in a type, empty subjects and types, courses not yet published, and courses hidden by a folder that is off; when every count is zero it reads "All in place"

#### Scenario: Filter by a check
- **WHEN** the admin clicks a check
- **THEN** the map shows only the folders and courses that check counts, and clicking it again shows everything

#### Scenario: Course in no folder
- **WHEN** a course's folder no longer exists in the draft (for example it was placed in a live folder through the course form after the draft deleted that folder)
- **THEN** the course is counted under "Courses in no folder" and listed there so it can be moved to a Type

#### Scenario: Course not in a type
- **WHEN** a course sits directly in a subject
- **THEN** it is counted under "Not in a type", and choosing that check lists those courses with a Move button

#### Scenario: Change list
- **WHEN** the admin clicks "Review and publish"
- **THEN** a dialog lists each change from the live catalogue in plain words: folders added, renamed, deleted, shown or hidden, audiences changed, and courses moved with their old and new paths, together with the checks

### Requirement: Publish changes
Publishing SHALL make the draft the live catalogue in one step, and only when every course and training sits in a Type.

#### Scenario: Publish
- **WHEN** the admin clicks "Publish changes" in the review dialog and every course is in a Type
- **THEN** the live folders become the draft's folders, every course moved in the draft takes its new category, subject and type, the draft is cleared, and the banner disappears

#### Scenario: Blocked by a course in no folder or not in a type
- **WHEN** any course is in no folder, or sits in a subject with no type
- **THEN** "Publish changes" is disabled and the dialog lists which courses must be placed in a type first

#### Scenario: Warnings do not block
- **WHEN** there are empty folders, courses not yet published, or courses hidden by a folder that is off
- **THEN** they are listed as warnings and publishing is still allowed

#### Scenario: Edits made elsewhere are kept
- **WHEN** a course not moved in the draft had its category, sub-category or type changed in the course form while the draft was open
- **THEN** publishing keeps that course's placement from the course form

#### Scenario: Same course moved in both places
- **WHEN** a course was moved in the draft and also changed in the course form
- **THEN** the change list shows the draft's move, and publishing applies it
