## Purpose
Lets admins organise courses and trainings as nested folders (Category, Subject, Type) and assign items into them from one place.

## ADDED Requirements

### Requirement: Course lister tab
The Training Needs page SHALL offer a Course lister tab (beside Levels and Clusters) that shows the catalogue as a collapsible folder tree with the contents of the selected folder beside it.

#### Scenario: Tree structure
- **WHEN** the admin opens the Course lister tab
- **THEN** a tree of Categories, their Subjects and their Types is shown, each with the number of items inside, and selecting a folder shows its courses and trainings

#### Scenario: Expand and collapse
- **WHEN** the admin expands or collapses a folder
- **THEN** its children appear or hide with a short transition

### Requirement: Manage folders at each level
Admins SHALL be able to add, rename, activate or deactivate, and delete folders at the Category, Subject and Type levels.

#### Scenario: Add a type
- **WHEN** the admin adds a Type under a Subject with a name not already used there
- **THEN** the Type appears in the tree and can receive items

#### Scenario: Duplicate name
- **WHEN** the admin uses a name that already exists at the same level and parent
- **THEN** the change is refused with a short message

#### Scenario: Delete a folder in use
- **WHEN** the admin tries to delete a folder that contains items or sub-folders
- **THEN** deletion is refused and the message says what it still contains

### Requirement: Assign and move items
Admins SHALL be able to assign existing courses and trainings to a Type folder, remove them, and move them to another folder, with each item in exactly one folder.

#### Scenario: Assign
- **WHEN** the admin picks courses or trainings through Assign on a Type folder
- **THEN** those items appear in the folder and their category, subject and type are set from it

#### Scenario: Move
- **WHEN** the admin moves an item to another folder
- **THEN** it leaves the old folder, appears in the new one, and its category, subject and type are updated

#### Scenario: Remove
- **WHEN** the admin removes an item from a Type folder
- **THEN** it stays in its Subject as an unsorted item and is not deleted

### Requirement: Nothing is lost
Items without a Type SHALL remain visible so that existing trainings do not disappear from the lister.

#### Scenario: Unsorted items
- **WHEN** a training has a category and subject but no type
- **THEN** it is listed under an Unsorted entry of its Subject and can be assigned to a Type

### Requirement: Consistency with the catalogue
The folder a training sits in SHALL match the category and sub-category used by the rest of the catalogue.

#### Scenario: Existing views
- **WHEN** a training is assigned or moved
- **THEN** training lists, filters and detail views show the same category and subject as the folder

### Requirement: Accessible and restrained motion
The tree SHALL be keyboard operable and motion SHALL be subtle and disabled under reduced-motion preferences.

#### Scenario: Keyboard use
- **WHEN** the admin uses the keyboard
- **THEN** folders can be focused, expanded, collapsed and selected, and items can be assigned or moved without a mouse
