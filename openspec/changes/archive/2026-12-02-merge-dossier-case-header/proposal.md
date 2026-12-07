## Why

The dossier's sticky navigation bar and the case header card are two full-width strips of the same height and weight stacked on top of each other. Neither reads as the page header, the employee name is visually weaker than the Prev/Next buttons, and the wide segmented progress bar adds a third thin horizontal line. Once the user scrolls, the stuck bar also loses who the case belongs to.

## What Changes

- Present the navigation row and the case details as **one visual card** with clear hierarchy: a muted breadcrumb/navigation row on top, a larger employee name below, and status on the right.
- Keep the existing sticky mechanism (sentinel, IntersectionObserver, `stuck` flag, full-bleed collapse). Only the navigation row stays sticky; the details part is normal flow, joined to it visually at rest.
- Replace the seven-segment progress bar with a **compact progress ring** (completed / total stages) plus the current stage name and next step.
- When stuck, the sticky bar additionally shows the employee name and a mini ring, so the case stays identifiable while scrolling.
- Enlarge the employee name (about 18px) so it is the strongest element in the header.
- No pills, capsules or chips; no nested inner panels (carried over from the previous direction).
- Supersedes the progress-bar, identity-zone and single-row layout requirements of the unarchived `compact-clearance-pipeline-header` change.

## Capabilities

### New Capabilities
- `offboarding-dossier-header`: The combined sticky navigation + case header at the top of the offboarding dossier, including resting and stuck states and the progress ring.

### Modified Capabilities
<!-- none in openspec/specs/ -->

## Impact

- `src/routes/offboarding/+page.svelte`: sticky bar markup (lines ~368-426) gains the stuck-only name and mini ring; spacing between the sticky bar and header is removed and corner radii are split.
- `src/lib/components/offboarding/ClearancePipeline.svelte`: rebuilt as the bottom half of the card (no top border/radius), with ring progress instead of segments.
- Possibly a small shared progress-ring snippet/component used in both states.
- No data or API changes; props of `ClearancePipeline` stay the same.
- Assumption: `compact-clearance-pipeline-header` should be archived before this change so the capability history stays ordered.
