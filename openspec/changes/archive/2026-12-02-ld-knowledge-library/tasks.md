## 1. Data

- [x] 1.1 Add `library/types.ts`, the `library/seed.ts` data (4 categories, 6 items) and `library/rules.ts` (`inAudience`, `reach`, `attachmentLabel`, `itemErrors`, `libraryAttention`, `fileError`, `imageError`). Extend the self-check (the audience union, empty means everyone, reach without duplicates, file type and size, required fields, the attention lists). Verify the self-check prints `ok`.
- [x] 1.2 Add `library/store.svelte.ts` (`ld-library-v1`, seed fallback, item save, status and delete with file clean-up, categories with the in-use guard). Load it in the L&D layout and include it in the dev simulator's reset. Verify with a store check script and `npm run check`.

## 2. Components

- [x] 2.1 Add `LibraryCard.svelte` (the `TrainingCard` look: 16:9 cover, status badge, category, attachment chip, reach). Verify with `npm run check`.
- [x] 2.2 Add `ItemEditor.svelte` (`Modal reveal="dots"`; fields, image upload, three audience checkbox groups with the live reach, attachment Upload / Link / None, Save / Save and publish / Cancel; the parent unmounts it in `onclose`). Verify with `npm run check`.
- [x] 2.3 Add `ItemView.svelte` (header with `CellGrid` facts, description, inline PDF preview or download link, Edit / Publish or Unpublish / Delete) and `LibraryCategories.svelte`. Verify with `npm run check`.

## 3. Page

- [x] 3.1 Add `routes/learning-development/knowledge-library/+page.svelte`: hero, amber attention, chips, category filter, search, Add item, card grid, `?item=` view, and `?view=settings`. Verify the menu's Library link opens it (not the placeholder) and that `npm run check` passes.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - add an item with an image and a PDF, then reload;
  - add a link item;
  - check the audience reach;
  - publish and unpublish, then delete;
  - the filters and search;
  - the categories, including the in-use guard.
