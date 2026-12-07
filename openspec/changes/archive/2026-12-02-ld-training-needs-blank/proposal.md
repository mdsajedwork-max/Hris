## Why

The Learning & Development · Manage → Training Needs page (requisitions, demand, suggested, catalog, mappings, view-as) is being dropped. The menu item stays, but the page must be empty so it can be rebuilt later from scratch.

## What Changes

- **BREAKING** Replace `/learning-development/needs` with an empty page showing only the "Training Needs" title.
- Remove the `TnaCatalog` component (used only by this page).
- Keep the menu entry and shared data (`requests/needs.ts`, `tna/*`), which the Create Plan page and selfcheck still use.
- Delete OpenSpec content for this page: the `ld-tna-master-data` change, and the `ld-training-needs` spec plus related needs sections in `ld-needs-and-responses`.

## Capabilities

### New Capabilities
- `ld-training-needs`: Training Needs page is an empty placeholder.

### Modified Capabilities
<!-- none -->

## Impact

- `src/routes/learning-development/needs/+page.svelte`, `src/lib/components/learning-development/needs/`
- `openspec/changes/ld-tna-master-data/`, `openspec/changes/ld-needs-and-responses/`
