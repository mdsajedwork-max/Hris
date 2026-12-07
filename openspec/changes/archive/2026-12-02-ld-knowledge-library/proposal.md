## Why

FDD-02 §4.7 (FR-7.1, FR-7.2) defines a Knowledge Library: reference material in library categories, targeted to departments, employee categories or designations. The "Library" sub-menu is still an empty placeholder. A library also needs the material itself, so each item can carry a file or a link (agreed in exploration).

## What Changes

- **Library page** at `/learning-development/knowledge-library` (the menu's existing address), in the same desk layout as Trainings, Invitations and Certificates:
  - `PageHero` figures: items, published, drafts, library categories, visible to everyone;
  - the joined amber "Needs attention" panel: drafts not published yet, published items visible to everyone (no audience), and items without an attachment;
  - chips **All · Published · Drafts**, a category filter, search, and an **Add item** button;
  - a card grid in the catalogue card style: a 16:9 image (or a cover tinted by category), status, category, attachment type and reach.
- **Library items** (FR-7.2):
  - title, short description, description and image;
  - a library category;
  - an **audience** of departments, employee categories and designations (empty means everyone);
  - an **attachment**: an uploaded file (PDF, DOCX or PPTX, up to 25 MB) or a link;
  - status Draft or Published, and last edited by and when.
- **Add and edit** in the dot-build modal (`Modal reveal="dots"`), like Course Builder's editors.
- **Item view** (`?item=`), in the same header style as a training: the title, a muted line, and a facts grid (category, audience, reach, attachment, status, last edited). Then the description, the attachment (PDFs preview inline; other files and links open or download), and the actions Edit, Publish or Unpublish, and Delete (with a confirmation).
- **Library categories** (FR-7.1) under `?view=settings`: add, rename, activate or deactivate, and delete only when unused. This uses the same pattern as the training Categories tab.
- **Sample data:** 4 library categories and 6 items, with links rather than files.

### Assumptions (accepted by proceeding)
- An audience matches an employee who is in **any** chosen department, employee category or designation; empty means everyone. Uploads are kept in the browser's media store (like Course Builder). L&D Admin and Trainer only.

### Non-goals
- The employee library with favourites (FR-9.11, the learner portal), view statistics, version history of attachments, and full-text search inside files.

## Capabilities

### New Capabilities
- `ld-knowledge-library`: library categories, library items with image, audience and attachment, the Library desk page, the item view, the dot-build editor, and Draft or Published status.

### Modified Capabilities
_None._

## Impact

- New `src/lib/data/learning-development/library/` (types, seed, pure rules: reach and attention, store `ld-library-v1`).
- New route `src/routes/learning-development/knowledge-library/+page.svelte`, which replaces the `[section]` placeholder for that address.
- New components under `src/lib/components/learning-development/library/`.
- Reuses `PageHero`, `AmberPanel`, `AttentionItem`, `Modal reveal="dots"`, `media.ts`, `MediaImg`, the `ui` kit and the dev simulator's reset.
- No new dependencies.
