## Why

When a user opens an employee dossier from the offboarding separation directory, they cannot easily navigate back to the list. The dossier is a client-side `viewMode` state toggle (not a route), so the browser back button does nothing, the breadcrumb is not clickable, and the existing "Return to Directory" buttons are positioned at the top and bottom of a very tall scrolling view — making them easy to miss or require excessive scrolling to reach.

## What Changes

- **Sticky back button** — A persistent, always-visible back button fixed to the viewport (top-left of the dossier workspace) that returns the user to the separation directory regardless of scroll position.
- **Clickable breadcrumb** — The "Off boarding" segment in the page header breadcrumb becomes a clickable link that navigates back to the directory view.
- **Browser back button support** — Sync `viewMode` state to a URL query parameter (`?dossier=<enroll>`) so the browser back/forward buttons work naturally for dossier navigation.
- **Floating action button (FAB)** — A circular back button fixed to the bottom-right corner as an additional always-visible escape affordance.

## Capabilities

### New Capabilities
- `offboarding-dossier-navigation`: Navigation patterns for moving between the separation directory list and individual employee dossiers, including sticky controls, breadcrumb integration, URL state sync, and keyboard shortcuts.

### Modified Capabilities
<!-- None — no prior main specs exist in openspec/specs/ -->

## Impact

- **Affected files:**
  - `src/routes/offboarding/+page.svelte` — add sticky back button, URL sync, breadcrumb click handler
  - `src/lib/components/offboarding/ClearancePipeline.svelte` — employee header banner area (sticky button placement)
  - `src/lib/components/layout/Breadcrumb.svelte` — support for clickable segments
  - `src/lib/components/layout/Header.svelte` — breadcrumb integration
- **Dependencies:** Uses SvelteKit's built-in `$app/state` and `$app/stores` for URL sync; no new packages needed.
- **Design system:** New sticky/FAB components should follow existing design tokens (rounded corners, primary color, shadow scale).
