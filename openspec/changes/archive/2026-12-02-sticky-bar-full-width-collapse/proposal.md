## Why

The sticky dossier action bar currently retains its card-like appearance (rounded corners, side padding, border, shadow) even when stuck to the top of the viewport. This creates a visual disconnect — the bar looks like a floating card pinned at the top rather than a natural extension of the page header. When stuck, the bar should collapse to a full-width header-like strip with only a bottom border, while keeping its content constrained to a centered container.

## What Changes

- **Intersection Observer detection** — Add a sentinel element above the sticky bar and use `IntersectionObserver` to detect when the bar transitions from normal to stuck state.
- **Full-width collapse when stuck** — When the bar sticks to the top, remove rounded corners, side padding, and shadow; the bar background extends full-width to the viewport edges.
- **Content stays constrained** — Inner content (buttons, case counter) remains within a centered max-width container to prevent excessive stretching on wide screens.
- **Animated transition** — Apply a smooth `transition-all duration-200` so the collapse/expand feels polished rather than abrupt.
- **Border-bottom preserved** — When stuck, keep only a bottom border to visually separate the bar from content below.

## Capabilities

### New Capabilities
<!-- None — this is a refinement of an existing capability -->

### Modified Capabilities
- `offboarding-dossier-navigation`: The sticky back button requirement is modified to include full-width collapse behavior when the bar reaches the top of the viewport.

## Impact

- **Affected files:**
  - `src/routes/offboarding/+page.svelte` — add sentinel element, Intersection Observer logic, `stuck` state, and conditional classes for the collapsed state
- **Dependencies:** Uses the native `IntersectionObserver` API — no new packages needed.
- **Design system:** Follows existing design tokens (border color, transition timing, max-width container pattern).
