## Why

The top header in the offboarding settlement page currently includes a segmented view mode switcher (`[Separation Directory] [Case Dossier]`). This creates visual clutter and redundant navigation because users already open an individual employee dossier directly via the existing "Open Dossier" button on each table row in the directory. Removing the top-level tab simplifies the header while preserving full drill-down and back navigation functionality.

## What Changes

- **Remove Top Header View Mode Segmented Switcher**: Remove the `Separation Directory / Case Dossier` segmented toggle in `src/routes/offboarding/+page.svelte`.
- **Preserve Action CTAs**: Keep the `+ Exit Interview` and `Settlement Top-Sheet` buttons cleanly aligned on the right.
- **Maintain In-Dossier Return Navigation**: Retain the existing `‹ Return to Directory` back navigation controls inside the Case Dossier workspace.

## Capabilities

### New Capabilities
- `directory-dossier-navigation`: Governs contextual navigation between the separation directory and individual employee case dossiers.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected Files**: `src/routes/offboarding/+page.svelte`
- **Dependencies**: None.
- **Breaking Changes**: None.
