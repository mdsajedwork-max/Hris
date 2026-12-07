## Why

The offboarding module provides end-to-end multi-department clearance and settlement calculations, but currently lacks an intake mechanism for HR to register new employee separations. Additionally, the Case Dossier contains redundant navigation layers (inner sub-tabs) and debug/demo action buttons (`Fast Clear All`, `Reset Record`) that add unnecessary cognitive load and do not reflect real HR operations. This UI-focused change introduces a clean, design-system-compliant separation intake flow while simplifying the dossier view layout.

## What Changes

- **New Separation Intake Modal**: Introduce a dedicated "New Separation" modal accessible from the offboarding header CTA (`+ New Separation`) to input employee details, separation type, last working day, notice period, and handover notes, adding the new record to the local reactive queue.
- **Remove Redundant Dossier Sub-Tabs**: Remove the inner `Dual View | Clearance Matrix | Settlement Top-Sheet` tab switcher from the dossier action bar and default to the clean, responsive side-by-side workspace layout.
- **Remove Demo Action Buttons**: Remove `Fast Clear All` and `Reset Record` from the `StageActionController` and replace with real status actions.
- **Clean Exit Interview Form**: Reset the exit interview modal to default blank state (with empty ratings and prompt inputs) so HR or employees can fill in live evaluation data.
- **Strict Design System Adherence**: Ensure all forms, buttons, badges, dialogs, and typography strictly follow HRIS enterprise tokens (`bg-surface`, `border-border-default`, `text-primary`, `rounded-xl`, proper focus rings).

## Capabilities

### New Capabilities
- `offboarding/separation-intake`: Modal dialog and reactive state handlers to capture new separation cases with validation and populate the separation directory.
- `offboarding/dossier-simplification`: Streamlined case dossier layout eliminating nested sub-tabs, removing artificial debug bypass buttons, and providing a clean exit interview input state.

### Modified Capabilities
<!-- None: No existing capabilities in openspec/specs -->

## Impact

- **UI Components**:
  - `src/routes/offboarding/+page.svelte` (header CTAs, dossier header cleanup)
  - `src/lib/components/offboarding/SeparationIntakeModal.svelte` (new component)
  - `src/lib/components/offboarding/StageActionController.svelte` (removal of demo triggers)
  - `src/lib/components/offboarding/ExitInterviewModal.svelte` (blank form defaults)
- **Data Stores & Models**:
  - `src/lib/data/offboardingMockData.ts` (helper function or types to scaffold default clearances for new records)
