## Why

When the dossier action bar sticks to the top, "Return to Directory" and the Case/Prev/Next controls move toward the center (screenshots: buttons at ~125px and ~1475px versus card content edges at ~47px and ~1571px). The stuck-state content wrapper uses `max-w-[1400px] mx-auto px-4`, which centers and narrows the content on wide screens, so the controls no longer line up with the content below.

## What Changes

- **Keep the same horizontal gap in stuck and unstuck states** — the bar's controls stay aligned with the left and right edges of the dossier content below.
- Remove the stuck-state `max-w-[1400px] mx-auto` on the bar's content wrapper and use fixed inner padding that matches the unstuck offset (`-mx-[18px]` bleed plus 18px page padding plus 16px bar padding = 34px per side).

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `offboarding-dossier-navigation`: the sticky bar's controls keep a constant horizontal alignment with the dossier content when stuck.

## Impact

- **Affected files:** `src/routes/offboarding/+page.svelte` (content wrapper class, around line 404)
- **Overlap:** touches the same wrapper class as `fix-sticky-bar-wrapper-width` (already applied: `w-full` in the unstuck branch); this change builds on it.
- **Dependencies:** none.
