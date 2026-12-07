## Why

Following the UI audit of `/offboarding`, several visual and stylistic inconsistencies were identified between the offboarding workflow and the core HRIS design system: ad-hoc inline badge and button styles bypassing design system primitives, hardcoded utility colors (`slate-*`, `rose-*`) instead of semantic theme tokens (`--status-absent`, `--status-present`), mismatched control heights in the directory filter toolbar, disparate KPI icon styling compared to `DashboardStats` gradient tiles, and a heavy pitch-black Net Settlement banner that creates visual imbalance in light mode. 

This change brings `/offboarding` into 100% visual parity with the HRIS design system tokens, dashboard aesthetics, and component hierarchy.

## What Changes

- **KPI Metric Tiles Alignment**: Update `OffboardingStats.svelte` to use the official design system icon-tile gradients (`grad-blue`, `grad-orange`, `grad-purple`, `grad-green`), standardized typography (`text-[11px] font-extrabold uppercase tracking-wider text-text-muted` and `text-[30px] font-black text-text-primary`), and refined active filter indicator rings matching `DashboardStats.svelte`.
- **Directory Toolbar Height Harmonization**: Standardize all filter controls in `SeparationDirectory.svelte` (search input, department blocker dropdown, and unit toggle pills) to an exact `h-9` (`36px`) height with consistent focus rings, inner padding, and subtle borders.
- **Net Settlement Banner Refinement**: Refactor the Net Settlement Payable highlight container in `SettlementTopSheet.svelte` to utilize the brand banner gradient (`banner-gradient`) or a clean elevated surface card with emerald accent indicators, harmonizing with both light and dark modes without creating a high-contrast void in light mode.
- **Semantic Token Discipline**: Replace hardcoded Tailwind `rose-*` and `emerald-*` classes across `SettlementTopSheet.svelte` and `ClearanceMatrix.svelte` with official design system tokens (`text-status-absent`, `bg-status-absent-bg`, `text-status-present`, `bg-status-present-bg`, `border-border-default`, `bg-surface-alt`).
- **SOP Stepper Visual Polish**: Refine `ClearancePipeline.svelte` step badges and add subtle progressive sequence cues to visually communicate continuous 7-stage SOP progression.

## Capabilities

### New Capabilities
- `offboarding-design-system-parity`: Defines the visual token alignment, gradient icon tiles, control height normalization, theme parity, and semantic status color rules for all offboarding UI components.

### Modified Capabilities
<!-- None. No existing specs are modified. -->

## Impact

- **Affected Components**:
  - `src/lib/components/offboarding/OffboardingStats.svelte`
  - `src/lib/components/offboarding/SeparationDirectory.svelte`
  - `src/lib/components/offboarding/SettlementTopSheet.svelte`
  - `src/lib/components/offboarding/ClearancePipeline.svelte`
  - `src/lib/components/offboarding/ClearanceMatrix.svelte`
  - `src/routes/offboarding/+page.svelte`
- **Dependencies**: No new npm dependencies; strictly leverages Tailwind CSS tokens defined in `src/lib/styles/tokens.css` and `src/routes/layout.css`.
