## Why

`slim-desk-side-panel` narrowed the left amber panel only inside the shared `DeskShell` frame. Seventeen other files (most L&D pages, the offboarding pages, `TrackerBody` and `AppraisalShell`) each hard-code their own copy of `lg:grid-cols-[320px_1fr]`, so on every menu and sub-menu that does not use `DeskShell` (for example L&D "Needs attention") the panel is still 320px on small laptops. The width must change everywhere the same way, and live in one place so it cannot drift again.

## What Changes

- Define the panel width once as a layout token `--desk-panel-w` in `tokens.css`: 240px by default (laptops from 1024px), 288px from 1280px, 320px from 1536px (unchanged on large screens).
- Replace every hard-coded `grid-cols-[320px_1fr]` panel layout with `grid-cols-[var(--desk-panel-w)_1fr]` (same breakpoint prefix as before, `lg:`, or `2xl:` for the wide Appraisal variant). This includes `DeskShell`, which moves from stepped hard-coded widths to the token.
- No layout restructuring and no per-page width values; `AmberPanel` padding from the earlier change is already shared by all of these pages.
- Large-screen (1536px+) and sub-1024px layouts are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `desk-side-panel`: the responsive width now applies to every page with the amber side panel, driven by one shared token, instead of only the shared desk frame. (Defined in the unarchived `slim-desk-side-panel` change; this change restates the requirement with the wider scope.)

## Impact

- `src/lib/styles/tokens.css` (new token with breakpoint values).
- 17 files containing `grid-cols-[320px_1fr]`: `DeskShell.svelte`, `AppraisalShell.svelte`, `TrackerBody.svelte`, and the L&D and offboarding route pages (certificates, course-management, create-plan-training and its create page, invitations, knowledge-library, needs, overview, participants, responses, exit-desk create, exit-settings, self-exit-process and its apply page).
- Supersedes the hard-coded width steps in `DeskShell` from `slim-desk-side-panel`; archive that change together with this one.
