## Why

The case header + SOP stepper in the offboarding dossier floats on the page background between carded sections, and its seven dots are stretched across the full width (~220px apart). It reads as an out-of-place wizard strip, wastes vertical space, and repeats the status three times. It should feel native to the page, compact, and still clearly visible.

## What Changes

- Wrap the header and stepper in one flat surface card (`bg-surface`, border, `rounded-xl`) matching the sticky bar, action controller and workspace cards. No nested inner cards.
- Replace the circle-and-connector dot stepper with a **tab-rail stepper**: a single row of numbered text labels (`01 Resign … 07 Pay`), each with a 2px underline bar coloured by state (done = green, current = primary, upcoming = border grey).
- No pills, capsules, chips or rounded badges anywhere in the section; the status stays a coloured dot + text.
- Current step is emphasised by colour and weight only, with its owner shown as a muted caption; full name, owner and date remain on hover.
- Rail sits in the same card below the identity row, divided by a hairline; overall height stays around 110px or less on desktop.
- Narrow screens: rail scrolls horizontally within the card (no page overflow); numbers stay visible, current label always shown.
- Supersedes the "flat header without outer card" and "dot progress line" requirements from the unarchived `offboarding-compact-header-stepper` change.

## Capabilities

### New Capabilities
- `offboarding-case-header`: Case header card and tab-rail SOP stepper shown at the top of the offboarding dossier (same capability path as the earlier unarchived change; not yet in `openspec/specs/`).

### Modified Capabilities
<!-- none in openspec/specs/ -->

## Impact

- `src/lib/components/offboarding/ClearancePipeline.svelte` (markup and classes only; props unchanged).
- No data, API or page-level changes; `src/routes/offboarding/+page.svelte` usage stays the same.
- Assumption: option D (tab-rail) was chosen from the exploration; options E/F were not selected.
