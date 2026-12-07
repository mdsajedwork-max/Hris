## Why

In the HRIS web application, when the user's operating system or browser prefers dark mode, Tailwind CSS v4's `dark:` utility variants trigger unconditionally across the UI, even when the user has explicitly selected Light Mode inside the application. This causes unsightly hybrid visuals: the sidebar search input renders as a dark charcoal blob, active KPI stat cards (e.g., Pending Clearances) develop a muddy dark-brown background, and progress bar tracks turn pitch black instead of light slate.

Now that the application's light theme is active by default, theme scoping must strictly follow the manual `.dark` class state on `document.documentElement` to prevent any unintended dark-mode styles from leaking into light mode.

## What Changes

- **Configure Tailwind v4 Dark Variant Scoping**: Add `@custom-variant dark (&:where(.dark, .dark *));` in `src/routes/layout.css` to re-bind all `dark:` utility classes strictly to the presence of the `.dark` class on the root element.
- **Refine Active KPI Filter Card Styling**: Update the active selected state of KPI stat cards in `OffboardingStats.svelte` so background tints remain clean, high-contrast, and harmonious in both light mode and dark mode without murky opacity stacking.
- **Standardize Micro-Progress Bar Track Styling**: Ensure table and dashboard progress bar tracks remain light slate (`bg-slate-100` / `bg-slate-200`) in light mode and dark slate (`dark:bg-slate-700` / `dark:bg-slate-800`) strictly under dark mode.
- **Sidebar Search Input Polish**: Ensure the search box in `Sidebar.svelte` has clean contrast, subtle border, and matching text tokens in both light and dark modes.

## Capabilities

### New Capabilities
- `theme-scoping`: Defines the requirements for manual class-based theme scoping, ensuring Tailwind CSS dark mode utilities and token variables activate only when the application root element has the `.dark` class.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected Files**:
  - `src/routes/layout.css`: Addition of `@custom-variant dark`.
  - `src/lib/components/offboarding/OffboardingStats.svelte`: Active card styling refinement.
  - `src/lib/components/layout/Sidebar.svelte`: Search box styling verification.
  - `src/lib/components/offboarding/SeparationDirectory.svelte`: Micro-progress track styling verification.
- **Dependencies**: No new external dependencies required; utilizes native Tailwind CSS v4 CSS-first variant directives.
- **Breaking Changes**: None.
