## MODIFIED Requirements

### Requirement: Course lister tab
The Training Needs page SHALL offer a Course lister tab (beside Levels and Clusters). Its body SHALL have two sections: a small one for adding a category, and a larger one, "Your categories", that shows the catalogue as a collapsible folder tree with the contents of the selected folder beside it. The tab's badge SHALL show the number of courses and trainings in the catalogue.

#### Scenario: Two sections
- **WHEN** the admin opens the Course lister tab
- **THEN** a compact "Add a category" section is shown above a larger "Your categories" section, and the add section stays visible whichever folder is selected

#### Scenario: Totals
- **WHEN** the "Your categories" section is shown
- **THEN** its header shows the number of categories and the number of courses, and both update as folders and courses change

#### Scenario: Tree structure
- **WHEN** the admin opens the Course lister tab
- **THEN** a tree of Categories, their Subjects and their Types is shown, each with its number of courses written as "N courses" (or "1 course"), and selecting a folder shows its courses and trainings

#### Scenario: One click to open a folder
- **WHEN** the admin clicks a folder's name in the tree
- **THEN** the folder is selected and expanded in the same click

#### Scenario: Expand and collapse
- **WHEN** the admin expands or collapses a folder
- **THEN** its children appear or hide with a short transition

#### Scenario: Expand all and collapse all
- **WHEN** the admin clicks "Expand all" in the "Your categories" header
- **THEN** every category and subject in the tree opens and the button changes to "Collapse all", which closes them all again; the selected folder does not change

#### Scenario: Tab badge
- **WHEN** the tabs are shown
- **THEN** the Course lister badge shows the number of courses and trainings, not the number of levels or clusters

#### Scenario: Nothing selected
- **WHEN** no folder is selected
- **THEN** the contents area shows one short prompt to pick a category on the left, offers no way to add a category there, and does not repeat the category list shown in the tree

### Requirement: Manage folders at each level
Admins SHALL be able to add, rename, show or hide in the catalogue, and delete folders at the Category, Subject and Type levels. Renaming and deleting SHALL be explicit actions, and deleting SHALL ask for confirmation.

#### Scenario: Add a category
- **WHEN** the admin enters a name not already used in the "Add a category" section and clicks Add (or presses Enter)
- **THEN** the category appears in the tree, is selected and opened, the field is cleared, and the contents area shows the new category ready for subjects

#### Scenario: Add a subject or type
- **WHEN** the admin clicks the "Add subject" or "Add type" button below the list for the selected folder, enters a name not already used there and saves
- **THEN** the folder appears in the tree and in the list

#### Scenario: Rename
- **WHEN** the admin clicks Rename on the selected folder, edits the name and clicks Save
- **THEN** the folder takes the new name; Cancel or Escape keeps the old name, and nothing is saved by just leaving the field

#### Scenario: Show in catalogue
- **WHEN** the admin turns "Show in catalogue" off for a folder
- **THEN** the folder is marked hidden in the tree and list, with the same effect as deactivating it before

#### Scenario: Duplicate name
- **WHEN** the admin uses a name that already exists at the same level and parent
- **THEN** the change is refused with a short message shown next to the field that was used

#### Scenario: Delete asks first
- **WHEN** the admin clicks Delete on a folder that holds no courses
- **THEN** a confirmation names the folder and any empty sub-folders that will be deleted with it, and the folder is deleted only if the admin confirms

#### Scenario: Delete a folder in use
- **WHEN** the admin tries to delete a folder that holds courses or trainings, directly or in a sub-folder
- **THEN** deletion is refused and the message says how many courses it still holds
