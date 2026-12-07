## Context

The HRIS application is built using Svelte 5 (with `$state`, `$derived`, `$props`), Tailwind CSS, Lucide icons, and custom design tokens (`src/lib/styles/tokens.css` and `src/routes/layout.css`).
The offboarding module currently renders a master `SeparationDirectory` and a detail `Case Dossier`. The change focuses entirely on UI clarity, form intake, and design system alignment without external backend synchronization.

## Goals / Non-Goals

**Goals:**
- Provide a modal to register new separation records with validation and dynamic insertion into the local queue.
- Eliminate inner sub-tabs in the Dossier view (`dossierTab`) to maintain a single, clean, dual-column responsive layout.
- Remove demo debug actions (`Fast Clear All`, `Reset Record`) from `StageActionController`.
- Make `ExitInterviewModal` start with unselected/empty inputs for fresh submissions.
- Strictly adhere to the design system (HSL tokens, 8px spacing grid, standard `h-9` buttons, border colors, dark mode support).

**Non-Goals:**
- Backend API or persistent database storage (this is a client-side prototype UI).
- Modifying payroll tax calculations or external bank disbursement protocols.

## Decisions

### 1. Separation Intake Modal (`SeparationIntakeModal.svelte`)
- **Structure**: Modal popup built with standard dialog overlay, header, multi-column input grid (Employee Code, Name, Designation, Department, Unit, Last Working Day, Separation Type, Notice Period Days, Remarks), and footer actions (`Cancel`, `Register Case`).
- **Data Scaffold**: When submitted, creates a complete `SeparationRecord` with default clearances initialized for all 8 departments (all 'Pending', except departments with dues computed based on separation type) and standard SOP stages.
- **Alternative Considered**: Inline row creation in table — rejected because separation intake requires ~8 fields and clearance initialization.

### 2. Dossier Layout Simplification
- **Removal**: Remove `dossierTab` state and sub-tab buttons (`Dual View`, `Clearance Matrix (8)`, `Settlement Top-Sheet`) from `src/routes/offboarding/+page.svelte`.
- **Layout**: Keep the side-by-side flex/grid layout (`flex-col lg:flex-row gap-6`) which automatically stacks neatly on tablet/mobile and provides side-by-side clearance matrix + settlement top-sheet on desktop.

### 3. Stage Action Controller Polish
- **Removal**: Remove `onFastClearAll` and `onResetRecord` props and corresponding UI buttons in `StageActionController.svelte`.
- **Focus**: Keep only legitimate stage transition actions (`Sign Off Stage`, `Approve & Forward`, `Generate Voucher`).

### 4. Blank Exit Interview Defaults
- Set initial rating state to `0` / unselected and textarea to empty string `""` in `ExitInterviewModal.svelte`.

## Risks / Trade-offs

- **[Risk]** Resetting mock state is no longer a one-click button for dev testing.
  → **Mitigation**: Page refresh resets the in-memory mock records anytime if needed.
- **[Risk]** New records need full clearance array structure to avoid undefined runtime errors in child components.
  → **Mitigation**: Implement a helper function `createNewSeparationRecord(formData)` with guaranteed complete schema defaults.
