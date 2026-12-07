## MODIFIED Requirements

### Requirement: Course lister tab
The Training Needs page SHALL offer a Course lister tab (beside Levels and Clusters). Its body SHALL be a toolbar (search, view switch, "+ Category") above a category map that uses the full width: each category is a heading with its totals, its subjects are cards laid out in a grid below it, and each subject card lists its types as plain lines. The tab's badge SHALL show the number of courses and trainings in the catalogue. The map SHALL show the draft catalogue whenever a draft exists, and the live catalogue otherwise.

#### Scenario: Category map
- **WHEN** the admin opens the Course lister tab
- **THEN** every category is shown as a heading with its number of courses and its "Who can see" summary, followed by a card for each of its subjects; each card shows the subject's name and number of courses and lists its types, each with its number of courses

#### Scenario: Large catalogue
- **WHEN** the catalogue has many categories, subjects and types
- **THEN** all of them are shown without expanding anything, nothing is indented more than one step inside a card, and the heading of the category being scrolled through stays visible at the top

#### Scenario: Folders view
- **WHEN** the "Folders" view is selected (the default)
- **THEN** cards show folder names and course counts only

#### Scenario: Folders and courses view
- **WHEN** the admin selects the "Folders + courses" view
- **THEN** every course and training is listed by title inside the subject or type it sits in, each marked published or not yet published

#### Scenario: Empty and hidden folders on the map
- **WHEN** a subject or type holds no courses, or has "Show in catalogue" off
- **THEN** it is marked "empty" or "hidden" on the map

#### Scenario: No categories yet
- **WHEN** the catalogue has no categories
- **THEN** the map shows one short prompt to add a category with "+ Category"

#### Scenario: Tab badge
- **WHEN** the tabs are shown
- **THEN** the Course lister badge shows the number of courses and trainings, not the number of levels or clusters

### Requirement: Manage folders at each level
Admins SHALL be able to add, rename, show or hide in the catalogue, and delete folders at the Category, Subject and Type levels. Clicking a folder on the map SHALL open an edit panel for it. Renaming and deleting SHALL be explicit actions, and deleting SHALL ask for confirmation. Every folder change SHALL be made in the catalogue draft and SHALL NOT change the live catalogue until it is published.

#### Scenario: Open a folder
- **WHEN** the admin clicks a category heading, a subject card or a type line on the map
- **THEN** an edit panel opens for that folder showing its path, Rename, Show in catalogue, Delete and Who can see, and closing it returns to the map at the same place

#### Scenario: Add a category
- **WHEN** the admin clicks "+ Category", enters a name not already used and saves
- **THEN** the category appears on the map and its edit panel opens, ready for subjects

#### Scenario: Add a subject or type
- **WHEN** the admin clicks "Add subject" in a category's panel (or "+ Subject" on its heading), or "Add type" in a subject's panel, enters a name not already used there and saves
- **THEN** the folder appears on the map and in the panel

#### Scenario: Rename
- **WHEN** the admin clicks Rename in the edit panel, edits the name and clicks Save
- **THEN** the folder takes the new name; Cancel or Escape keeps the old name, and nothing is saved by just leaving the field

#### Scenario: Show in catalogue
- **WHEN** the admin turns "Show in catalogue" off for a folder
- **THEN** the folder is marked hidden on the map, and once published its courses are hidden from learners' Browse list

#### Scenario: Duplicate name
- **WHEN** the admin uses a name that already exists at the same level and parent
- **THEN** the change is refused with a short message shown next to the field that was used

#### Scenario: Delete asks first
- **WHEN** the admin clicks Delete on a folder that holds no courses
- **THEN** a confirmation names the folder and any empty sub-folders that will be deleted with it, and the folder is deleted only if the admin confirms

#### Scenario: Delete a folder in use
- **WHEN** the admin tries to delete a folder that holds courses or trainings, directly or in a sub-folder
- **THEN** deletion is refused and the message says how many courses it still holds

#### Scenario: Live catalogue untouched
- **WHEN** the admin adds, renames, hides or deletes a folder in the Course lister
- **THEN** learners, the course form, course views and reports still show the folders as they were until the draft is published

### Requirement: Assign and move items
Admins SHALL be able to add existing courses and trainings to a Subject or a Type, remove them from a Type, and move them to another Subject or Type, from the folder's edit panel, with each item in exactly one folder. These placements SHALL be made in the catalogue draft and applied to the courses only when the draft is published.

#### Scenario: Add courses to a Type
- **WHEN** the admin picks courses or trainings through "Add courses" on a Type folder
- **THEN** those items appear in that folder on the map and in the panel

#### Scenario: Add courses to a Subject
- **WHEN** the admin picks courses or trainings through "Add courses" on a Subject folder
- **THEN** those items appear in the Subject, with no type

#### Scenario: Move
- **WHEN** the admin clicks Move on a course, searches for a Subject or Type by name and picks it
- **THEN** the course leaves the old folder and appears in the new one on the map

#### Scenario: Move search
- **WHEN** the admin types in the Move dialog's search
- **THEN** only Subjects and Types whose name or path matches are listed, each shown with its path, and the course's current folder is marked

#### Scenario: Remove
- **WHEN** the admin removes an item from a Type folder
- **THEN** it stays in its Subject as one of the Subject's courses and is not deleted

#### Scenario: Placement goes live on publish
- **WHEN** a course has been moved in the draft and the draft is published
- **THEN** the course's category, subject and type are set from its folder in the draft

### Requirement: Consistency with the catalogue
The folder a training sits in SHALL match the category and sub-category used by the rest of the catalogue once the draft is published.

#### Scenario: Existing views
- **WHEN** a draft with course moves is published
- **THEN** training lists, filters and detail views show the same category and subject as the folder

#### Scenario: Before publishing
- **WHEN** a course has been moved in the draft and the draft is not yet published
- **THEN** training lists, filters and detail views still show its live category and subject

### Requirement: Accessible and restrained motion
The map, its views and the edit panel SHALL be keyboard operable, and motion SHALL be subtle and disabled under reduced-motion preferences.

#### Scenario: Keyboard use
- **WHEN** the admin uses the keyboard
- **THEN** categories, subjects and types on the map can be focused and opened, the edit panel can be used and closed with Escape, and items can be added, moved, published or discarded without a mouse

#### Scenario: Reduced motion
- **WHEN** the person prefers reduced motion
- **THEN** the panel and the map open and filter without animation

### Requirement: Setting who can see
HR SHALL be able to view and change a folder's audience from the folder's edit panel. Audience changes SHALL be made in the catalogue draft.

#### Scenario: Summary and count
- **WHEN** a folder's edit panel is open
- **THEN** it shows "Who can see" with a plain summary (for example "Upper, Mid · all clusters" or "Everyone") and "N of M employees", counting everyone allowed by this folder and all folders above it in the draft

#### Scenario: Change
- **WHEN** HR clicks Change, ticks or unticks levels and clusters, and clicks Save
- **THEN** the folder's audience is saved in the draft, and the summary, count and map marker update; Cancel leaves it as it was

#### Scenario: Live count in the picker
- **WHEN** HR ticks or unticks a box in the picker
- **THEN** the picker shows how many employees would be able to see courses in the folder before saving

#### Scenario: Map marker
- **WHEN** a folder has its own limit
- **THEN** it shows a small "limited" marker on the map; folders with no limit of their own show none

#### Scenario: Older data
- **WHEN** folders saved before this change are loaded
- **THEN** they have no limits and are visible to everyone, as before

### Requirement: Catalogue respects folders
The learner's Browse list of optional courses SHALL show only courses whose live folders allow the person and whose live folders are all shown in the catalogue. The catalogue draft SHALL NOT affect what learners see.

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

#### Scenario: Draft not visible to learners
- **WHEN** the draft hides a folder, narrows its audience or moves a course, and has not been published
- **THEN** learners' Browse lists are unchanged

### Requirement: Focused tab layout
The Course lister tab SHALL show only what applies to the course catalogue.

#### Scenario: No people-grouping controls
- **WHEN** the Course lister tab is open
- **THEN** the "Reset to sample groups" action and the employee "Needs attention" panel are not shown, and the map uses the full width

#### Scenario: Other tabs unchanged
- **WHEN** the Levels or Clusters tab is open
- **THEN** the reset action and the "Needs attention" panel are shown as before

## ADDED Requirements

### Requirement: Catalogue draft
Changes made in the Course lister SHALL be collected in one catalogue draft, saved with the training data, until they are published or discarded.

#### Scenario: Draft starts on the first change
- **WHEN** no draft exists and the admin makes any folder, audience or placement change in the Course lister
- **THEN** a draft starts from the live catalogue with that change applied, and a banner reads "Draft: N changes not live yet" with Review and publish, and Discard

#### Scenario: Draft is kept
- **WHEN** the admin leaves the page or reloads with a draft open
- **THEN** the draft and its changes are still there when the Course lister is opened again

#### Scenario: Discard
- **WHEN** the admin clicks Discard and confirms
- **THEN** the draft is dropped, the map shows the live catalogue, and nothing live changes

#### Scenario: Back to no changes
- **WHEN** the draft's changes are undone by hand so it matches the live catalogue again
- **THEN** the banner says there are no changes to publish and Publish is not offered

#### Scenario: Older data
- **WHEN** training data saved before this change is loaded
- **THEN** there is no draft and the map shows the live catalogue

### Requirement: Review before publishing
The Course lister SHALL show checks on the catalogue it displays and, before publishing, the list of changes since the last publish.

#### Scenario: Check bar
- **WHEN** the Course lister is shown
- **THEN** a check bar shows the number of courses in no folder, empty subjects and types, courses not yet published, and courses hidden by a folder that is off; when every count is zero it reads "All in place"

#### Scenario: Filter by a check
- **WHEN** the admin clicks a check
- **THEN** the map shows only the folders and courses that check counts, and clicking it again shows everything

#### Scenario: Course in no folder
- **WHEN** a course's folder no longer exists in the draft (for example it was placed in a live folder through the course form after the draft deleted that folder)
- **THEN** the course is counted under "Courses in no folder" and listed there so it can be moved to a folder

#### Scenario: Change list
- **WHEN** the admin clicks "Review and publish"
- **THEN** a dialog lists each change from the live catalogue in plain words: folders added, renamed, deleted, shown or hidden, audiences changed, and courses moved with their old and new paths, together with the checks

### Requirement: Publish changes
Publishing SHALL make the draft the live catalogue in one step.

#### Scenario: Publish
- **WHEN** the admin clicks "Publish changes" in the review dialog and no course is in no folder
- **THEN** the live folders become the draft's folders, every course moved in the draft takes its new category, subject and type, the draft is cleared, and the banner disappears

#### Scenario: Blocked by a course in no folder
- **WHEN** any course is in no folder
- **THEN** "Publish changes" is disabled and the dialog says which courses must be placed first

#### Scenario: Warnings do not block
- **WHEN** there are empty folders, courses not yet published, or courses hidden by a folder that is off
- **THEN** they are listed as warnings and publishing is still allowed

#### Scenario: Edits made elsewhere are kept
- **WHEN** a course not moved in the draft had its category or subject changed in the course form while the draft was open
- **THEN** publishing keeps that course's category and subject from the course form

#### Scenario: Same course moved in both places
- **WHEN** a course was moved in the draft and also changed in the course form
- **THEN** the change list shows the draft's move, and publishing applies it

### Requirement: Search the map
The Course lister SHALL let the admin find folders and courses by name.

#### Scenario: Search
- **WHEN** the admin types in the search field
- **THEN** the map shows only categories, subjects and types whose name matches, or that hold a course whose title or code matches, together with the folders above them

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** the map says no folders or courses match and offers to clear the search
