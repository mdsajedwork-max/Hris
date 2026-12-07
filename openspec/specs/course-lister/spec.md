# course-lister Specification

## Purpose
TBD - created by archiving change course-lister-folder-audience. Update Purpose after archive.

## Requirements

### Requirement: Folder audience
Every folder (category, subject and type) SHALL have a "Who can see" setting made of zero or more levels and zero or more clusters. A folder allows a person when the person's level is one of its levels (or it has no levels) **and** the person's cluster is one of its clusters (or it has no clusters). A folder with no levels and no clusters SHALL allow everyone.

#### Scenario: No limits
- **WHEN** a folder has no levels and no clusters ticked
- **THEN** its summary reads "Everyone" and every employee is allowed by it

#### Scenario: Levels only
- **WHEN** a folder has Upper and Mid ticked and no clusters
- **THEN** employees at Upper or Mid level are allowed, whatever their cluster, and others are not

#### Scenario: Levels and clusters
- **WHEN** a folder has Upper ticked and the Sales cluster ticked
- **THEN** only Upper-level employees whose cluster is Sales are allowed

#### Scenario: Person without a level or cluster
- **WHEN** a folder limits levels and an employee has no level (or limits clusters and the employee has no cluster)
- **THEN** that employee is not allowed by the folder

#### Scenario: Cluster membership
- **WHEN** an employee matches the rules of several clusters
- **THEN** only their own cluster (the first matching one, as counted on the Clusters tab) is used

#### Scenario: Deleted level or cluster
- **WHEN** a folder's limit names a level or cluster that no longer exists
- **THEN** that entry matches nobody, the folder never becomes open to everyone because of it, and the folder shows a warning that a level or cluster it uses was removed

### Requirement: Narrowing down the path
A person SHALL be allowed to see a course only when every folder on its path (its category, its subject, and its type when it has one) allows them. Sub-folders can only narrow who sees a course, never widen it.

#### Scenario: Parent limits, child open
- **WHEN** a category allows only Upper and a subject inside it has no limits
- **THEN** courses in the subject are visible only to Upper-level employees

#### Scenario: Both limit
- **WHEN** a category allows Upper and Mid, and a type inside it allows only the Export cluster
- **THEN** courses in that type are visible only to Upper or Mid employees in the Export cluster

#### Scenario: Picker respects parents
- **WHEN** HR opens Who can see on a sub-folder whose parent folders limit levels or clusters
- **THEN** levels and clusters the parents exclude are shown greyed out and cannot be ticked, with a note naming the folder that limits them

### Requirement: Setting who can see
HR SHALL be able to view and change a folder's audience from the selected folder in "Your categories".

#### Scenario: Summary and count
- **WHEN** a folder is selected
- **THEN** its header shows "Who can see" with a plain summary (for example "Upper, Mid · all clusters" or "Everyone") and "N of M employees", counting everyone allowed by this folder and all folders above it

#### Scenario: Change
- **WHEN** HR clicks Change, ticks or unticks levels and clusters, and clicks Save
- **THEN** the folder's audience is saved, and the summary, count and tree marker update; Cancel leaves it as it was

#### Scenario: Live count in the picker
- **WHEN** HR ticks or unticks a box in the picker
- **THEN** the picker shows how many employees would be able to see courses in the folder before saving

#### Scenario: Tree marker
- **WHEN** a folder has its own limit
- **THEN** it shows a small "limited" marker in the tree; folders with no limit of their own show none

#### Scenario: Older data
- **WHEN** folders saved before this change are loaded
- **THEN** they have no limits and are visible to everyone, as before

### Requirement: Catalogue respects folders
The learner's Browse list of optional courses SHALL show only courses whose folders allow the person and whose folders are all shown in the catalogue.

#### Scenario: Allowed course
- **WHEN** a published optional e-learning course sits in folders that allow the learner
- **THEN** it appears in the learner's Browse list, as before

#### Scenario: Not allowed
- **WHEN** any folder on a course's path does not allow the learner
- **THEN** the course does not appear in that learner's Browse list

#### Scenario: Hidden folder
- **WHEN** "Show in catalogue" is off for any folder on a course's path
- **THEN** the course does not appear in any learner's Browse list

#### Scenario: Already in the course
- **WHEN** a learner is already a participant of a course, or it is mandatory for them, or they were invited
- **THEN** folder audiences do not remove it from their own courses, trainings or invitations
