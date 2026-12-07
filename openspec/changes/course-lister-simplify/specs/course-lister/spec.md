## MODIFIED Requirements

### Requirement: Course lister tab
The Training Needs page SHALL offer a Course lister tab (beside Levels and Clusters) that shows the catalogue as a collapsible folder tree with the contents of the selected folder beside it. The tab's badge SHALL show the number of courses and trainings in the catalogue.

#### Scenario: Tree structure
- **WHEN** the admin opens the Course lister tab
- **THEN** a tree of Categories, their Subjects and their Types is shown, each with its number of courses written as "N courses" (or "1 course"), and selecting a folder shows its courses and trainings

#### Scenario: One click to open a folder
- **WHEN** the admin clicks a folder's name in the tree
- **THEN** the folder is selected and expanded in the same click

#### Scenario: Expand and collapse
- **WHEN** the admin expands or collapses a folder
- **THEN** its children appear or hide with a short transition

#### Scenario: Tab badge
- **WHEN** the tabs are shown
- **THEN** the Course lister badge shows the number of courses and trainings, not the number of levels or clusters

#### Scenario: Nothing selected
- **WHEN** no folder is selected
- **THEN** the contents area shows one short prompt to pick a category on the left or add one, and does not repeat the category list shown in the tree

### Requirement: Manage folders at each level
Admins SHALL be able to add, rename, show or hide in the catalogue, and delete folders at the Category, Subject and Type levels. Renaming and deleting SHALL be explicit actions, and deleting SHALL ask for confirmation.

#### Scenario: Add a folder
- **WHEN** the admin clicks the "Add category", "Add subject" or "Add type" button below the list, enters a name not already used there and saves
- **THEN** the folder appears in the tree and in the list

#### Scenario: Rename
- **WHEN** the admin clicks Rename on the selected folder, edits the name and clicks Save
- **THEN** the folder takes the new name; Cancel or Escape keeps the old name, and nothing is saved by just leaving the field

#### Scenario: Show in catalogue
- **WHEN** the admin turns "Show in catalogue" off for a folder
- **THEN** the folder is marked hidden in the tree and list, with the same effect as deactivating it before

#### Scenario: Duplicate name
- **WHEN** the admin uses a name that already exists at the same level and parent
- **THEN** the change is refused with a short message

#### Scenario: Delete asks first
- **WHEN** the admin clicks Delete on a folder that holds no courses
- **THEN** a confirmation names the folder and any empty sub-folders that will be deleted with it, and the folder is deleted only if the admin confirms

#### Scenario: Delete a folder in use
- **WHEN** the admin tries to delete a folder that holds courses or trainings, directly or in a sub-folder
- **THEN** deletion is refused and the message says how many courses it still holds

### Requirement: Assign and move items
Admins SHALL be able to add existing courses and trainings to a Subject or a Type, remove them from a Type, and move them to another Subject or Type, with each item in exactly one folder.

#### Scenario: Add courses to a Type
- **WHEN** the admin picks courses or trainings through "Add courses" on a Type folder
- **THEN** those items appear in the folder and their category, subject and type are set from it

#### Scenario: Add courses to a Subject
- **WHEN** the admin picks courses or trainings through "Add courses" on a Subject folder
- **THEN** those items appear in the Subject, their category and subject are set from it, and they have no type

#### Scenario: Move
- **WHEN** the admin clicks Move on a course, searches for a Subject or Type by name and picks it
- **THEN** the course leaves the old folder, appears in the new one, and its category, subject and type are updated

#### Scenario: Move search
- **WHEN** the admin types in the Move dialog's search
- **THEN** only Subjects and Types whose name or path matches are listed, each shown with its path, and the course's current folder is marked

#### Scenario: Remove
- **WHEN** the admin removes an item from a Type folder
- **THEN** it stays in its Subject as one of the Subject's courses and is not deleted

### Requirement: Nothing is lost
Courses without a Type SHALL remain visible, listed as courses of their Subject.

#### Scenario: Subject courses
- **WHEN** a training has a category and subject but no type
- **THEN** it is listed among its Subject's courses, without an "Unsorted" label, and can be moved to a Type

## ADDED Requirements

### Requirement: Plain language
The Course lister SHALL use everyday words that need no explanation.

#### Scenario: Labels
- **WHEN** the admin uses the Course lister
- **THEN** actions and labels read "Add courses", "Move", "Rename", "Delete" and "Show in catalogue", counts read "courses", and the second level is called "Subject" in every label and message, including error messages

### Requirement: Focused tab layout
The Course lister tab SHALL show only what applies to the course catalogue.

#### Scenario: No people-grouping controls
- **WHEN** the Course lister tab is open
- **THEN** the "Reset to sample groups" action and the employee "Needs attention" panel are not shown, and the tree and contents use the full width

#### Scenario: Other tabs unchanged
- **WHEN** the Levels or Clusters tab is open
- **THEN** the reset action and the "Needs attention" panel are shown as before
