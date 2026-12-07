## Context

The other L&D pages share one desk layout:
- `PageHero`, then the joined grid (`-mt-12 … lg:grid-cols-[320px_1fr]`) with an `AmberPanel` plus `AttentionItem`;
- chip tabs (`bg-primary-soft text-primary`), with views in the address (`?item=`, `?view=settings`);
- a card grid in the `TrainingCard` style (16:9 cover, a cover tinted by category when there is no image);
- a detail view headed like `TrainingView` (title, muted line, `CellGrid` facts).

Modals use `Modal reveal="dots"`. Uploads go through `media.ts` (IndexedDB) and display with `MediaImg`. The training Categories tab shows the category-settings pattern. `employees.ts` provides `DEPARTMENTS`, `CATEGORIES`, `DESIGNATIONS` and `EMPLOYEES`. The menu slug is already `knowledge-library`.

Requirements are in `specs/ld-knowledge-library/spec.md`.

## Goals / Non-Goals

**Goals:**
- Look and behave like the sibling pages; reuse components rather than restyle them.

**Non-Goals:**
- The learner library and favourites, analytics, and file versioning.

## Decisions

1. **Data** (`library/types.ts`):
   ```
   LibraryCategory { id, name, active }
   LibraryItem { id, title, shortDesc, description, imageId?, categoryId,
                 audience: { departments: string[]; categories: string[]; designations: string[] },
                 attachment: { kind: 'file'; fileId; name; size; mime } | { kind: 'link'; url } | null,
                 status: 'draft' | 'published', updatedBy, updatedAt }
   ```
   This is a separate store, `library/store.svelte.ts`, using the key `ld-library-v1`. It is independent of trainings, so no other data resets.

2. **Pure rules** (`library/rules.ts`):
   - `inAudience(e, a)` (union; empty means everyone) and `reach(a, employees)`;
   - `attachmentLabel` (PDF, Word, PowerPoint, Link or None);
   - `itemErrors(draft, categories)`;
   - `libraryAttention(items)`;
   - `fileError(file)` and `imageError(file)` (type and size checks).

   They are covered by the self-check.

3. **Store API.** `load` (seed fallback), `save`, and the item methods:
   - `saveItem(item)`: adds or replaces it, sets `updatedAt` and `updatedBy`, and removes files of the previous version that nothing uses any more through `deleteFile`;
   - `setStatus(id, status)`;
   - `deleteItem(id)`: removes the item and its files.

   The category methods `addCategory`, `renameCategory`, `toggleCategory` and `deleteCategory` (blocked while in use, with a count) mirror the training store. The L&D layout calls `libraryStore.load()`, and the dev simulator's reset includes it.

4. **Components** (`components/learning-development/library/`):
   - `LibraryCard.svelte`: the `TrainingCard` look, with an attachment chip and reach.
   - `ItemEditor.svelte`: `Modal reveal="dots"` with the fields title, short description (with a counter), description, image, category, an audience of three checkbox groups with the live reach, the attachment (an Upload / Link / None radio), and the buttons Save / Save and publish / Cancel.
   - `ItemView.svelte`: a header and `CellGrid` facts, the description, and the attachment block. A PDF shows inline in an `<iframe>` from `getUrl`. Other files show a download link (an `<a download>` with an object URL). Links open in a new tab. Actions are Edit, Publish or Unpublish, and Delete.
   - `LibraryCategories.svelte`: the training `CategoriesTab` pattern without sub-categories.

   The editor follows the Course Builder rule: the parent unmounts it in `onclose`, after the dissolve.

5. **Page.** `routes/learning-development/knowledge-library/+page.svelte` composes the hero, the amber panel, and either the list (chips, filters, grid) or the item view or settings, chosen from the query. The hero figures and attention come from `rules.ts`.

6. **Seed.** 4 categories (Policies, How-to guides, Safety, Leadership) and 6 items with links to public sample documents, mixed audiences (one for everyone, one for Factory plus Worker, and so on), and statuses (4 published, 2 drafts, one without an attachment).

## Risks / Trade-offs

- [Files live in one browser only] → The same limit as Course Builder. `media.ts` is the seam for a real upload API.
- [The union of audiences can be broader than intended] → The editor shows the live reach count, so the effect is visible before saving.
- [DOCX and PPTX cannot preview in the browser] → They show a download link. Only PDFs preview inline.
