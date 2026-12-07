## MODIFIED Requirements

### Requirement: Categories and sub-categories
The desk settings view SHALL show categories and sub-categories with their active state and the number of trainings using each, without letting users change them there. Categories and sub-categories SHALL be created, renamed, activated or deactivated, and deleted only in the Course lister on the Training Needs page, and the settings view SHALL link to it. Inactive categories SHALL NOT be offered for new trainings. A category or sub-category that a training uses SHALL NOT be deletable.

#### Scenario: View only in settings
- **WHEN** the user opens the Categories tab in Training Settings
- **THEN** categories and sub-categories are listed with their active state and usage, and there are no add, rename, activate or delete controls

#### Scenario: Link to the Course lister
- **WHEN** the user clicks "Edit in Course lister" in the Categories tab
- **THEN** the Training Needs page opens on the Course lister tab

#### Scenario: Settings shows the live catalogue
- **WHEN** the Course lister has an unpublished draft
- **THEN** the Categories tab shows the live categories, with a note that unpublished changes exist in the Course lister

#### Scenario: Delete in-use category blocked
- **WHEN** the user tries to delete, in the Course lister, a category that any training uses
- **THEN** deletion is refused, with a message giving the number of trainings that use it

#### Scenario: Duplicate name rejected
- **WHEN** the user creates, in the Course lister, a category whose name matches an existing one (case-insensitive)
- **THEN** creation is blocked
