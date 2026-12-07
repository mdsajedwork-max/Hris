# ld-knowledge-library Specification

## Purpose
Lets L&D keep a Knowledge Library of reference material (files or links with a description and image), organised in library categories and targeted to the employees it is for (FDD-02 FR-7.1, FR-7.2).

## Requirements

### Requirement: Library page
The "Library" sub-menu SHALL open the Library page at `/learning-development/knowledge-library`, using the same desk layout as the other L&D pages:
- hero figures: items, published, drafts, library categories, and items visible to everyone;
- a "Needs attention" panel listing drafts, published items visible to everyone, and items without an attachment, each linking to the item;
- All / Published / Drafts chips with counts, a library-category filter, a search by title, and an Add item action;
- a grid of item cards, each showing the image (or a cover tinted by category), the title, the short description, the status, the category, the attachment type (PDF, Word, PowerPoint, Link or None) and the reach (number of employees, or "Everyone").

Only L&D Admin and Trainer SHALL see it.

#### Scenario: Menu opens the page
- **WHEN** the user clicks Learning & Development → Library
- **THEN** the Library page opens, not the placeholder

#### Scenario: Filter and search
- **WHEN** the user picks Published, a category, and types part of a title
- **THEN** only published items in that category whose title matches are shown

### Requirement: Library items
A library item SHALL have:
- a title (required) and a short description (required, at most 200 characters);
- a description and an optional image (PNG, JPG or WebP, at most 5 MB);
- a library category (required, active);
- an audience;
- an optional attachment;
- a status of Draft or Published;
- last edited by and when.

The attachment SHALL be either an uploaded file (PDF, DOCX or PPTX, at most 25 MB), kept so it survives reloads, or an `http(s)` link.

#### Scenario: Wrong file type
- **WHEN** the user attaches a .zip file
- **THEN** it is rejected with "PDF, Word or PowerPoint only"

#### Scenario: File too large
- **WHEN** the user attaches a 40 MB PDF
- **THEN** it is rejected with "Files up to 25 MB"

### Requirement: Audience and reach
An item's audience SHALL be any combination of departments, employee categories (Management, Non-management, Worker) and designations. An employee SHALL be in the audience when they match **any** chosen value. An empty audience SHALL mean everyone. The reach SHALL be the number of employees in the audience.

#### Scenario: Union
- **WHEN** the audience is department Sales and designation Manager
- **THEN** the reach counts every Sales employee plus every Manager, each once

#### Scenario: Everyone
- **WHEN** no audience value is chosen
- **THEN** the item shows "Everyone" and is listed under "Visible to everyone" in the attention panel while published

### Requirement: Add and edit in the dot-build modal
Add item and Edit SHALL open the editor in the dot-build modal. Saving SHALL validate the required fields, store any new file or image, remove replaced files that no other item uses, and update last edited. New items SHALL start as Draft unless the user chooses "Save and publish".

#### Scenario: Save as draft
- **WHEN** the user fills the required fields and saves
- **THEN** the item appears with status Draft

#### Scenario: Missing title
- **WHEN** the user saves without a title
- **THEN** the editor stays open with "Enter a title"

### Requirement: Item view
Opening an item (`?item=<id>`) SHALL show:
- a back link;
- the title with a muted line (category, status);
- a facts grid: category, audience, reach, attachment, status, last edited;
- the description;
- the attachment: PDFs preview inline, while other files and links offer Open or Download;
- the actions Edit, Publish or Unpublish, and Delete.

Delete SHALL ask for confirmation and remove the item's stored files. An unknown id SHALL show "Item not found" with a way back.

#### Scenario: Publish
- **WHEN** the user publishes a draft
- **THEN** its status becomes Published and the hero counts update

#### Scenario: Delete
- **WHEN** the user confirms Delete
- **THEN** the item and its stored file and image are removed

### Requirement: Library categories
The settings view (`?view=settings`) SHALL let the user add, rename, activate or deactivate, and delete library categories. Names SHALL be unique (case-insensitive). A category used by any item SHALL NOT be deletable, and the message gives the count. Inactive categories SHALL NOT be offered for new items.

#### Scenario: Delete in use
- **WHEN** the user deletes a category used by 3 items
- **THEN** it is refused with "In use by 3 items"

### Requirement: Persistence
Items and library categories SHALL persist across reloads, seeded on first use with 4 categories and 6 items. Missing or corrupt storage SHALL fall back to the seed. The dev simulator's "Reset sample data" SHALL also reset the library.

#### Scenario: Reload
- **WHEN** the user adds an item and reloads
- **THEN** the item is still listed
