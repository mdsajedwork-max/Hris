## Why

When the sticky dossier action bar is stuck to the top of the viewport, it remains constrained by the `<main>` element's 18px horizontal padding (`p-[18px]`). This creates visible gaps on both sides — between the sidebar and the bar on the left, and between the bar and the window edge on the right. The bar should break out of this padding to span the full width of the main canvas (sidebar edge → window edge) when stuck.

## What Changes

- **Negative margin breakout** — When the bar is in the stuck state, apply `-mx-[18px]` to counteract the `<main>` element's 18px horizontal padding, allowing the bar's background and border to extend to the edges of the main canvas.
- **Content remains constrained** — The inner content wrapper (`max-w-[1400px] mx-auto px-4`) continues to keep buttons and controls centered and properly spaced.

## Capabilities

### New Capabilities
<!-- None — this is a refinement of an existing capability -->

### Modified Capabilities
- `offboarding-dossier-navigation`: The sticky bar full-width collapse requirement is modified to include breaking out of the parent `<main>` element's horizontal padding when stuck.

## Impact

- **Affected files:**
  - `src/routes/offboarding/+page.svelte` — add `-mx-[18px]` to the stuck state conditional classes
- **Dependencies:** No new packages needed.
- **Design system:** Follows existing design tokens and layout patterns.
