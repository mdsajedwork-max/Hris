## Why

Exploration of the offboarding flow found real defects (state leaking between cases, Esc closing the dossier under an open modal, ambiguous header actions, Prev/Next ignoring the working queue) and a UX that feels heavier than it is: the same action is reachable from 4-5 places and the next step of the SOP is not obvious.

## What Changes

- **Fix** clearance checklist state leaking between cases (state becomes per-record).
- **Fix** Esc closing the dossier while a modal is open (Esc closes the topmost modal first).
- **Fix** header "Exit Interview" / "Settlement Top-Sheet" acting on an implicit first record: show only inside a dossier.
- **Fix** Prev/Next to follow the directory's currently filtered/sorted queue, with no silent wrap (disabled at ends).
- **Fix** new separation intake to open the new case's dossier after creation.
- **Simplify** navigation: keep breadcrumb, sticky bar and Esc; remove the floating action button and the duplicate bottom return/Prev/Next bar.
- **Simplify** entry points: the stage controller is the single primary "next action"; Exit Interview and Settlement Top-Sheet keep one primary entry each plus contextual links.
- **Simplify** clearance: a checklist department enables its Clear action once all its checks are ticked, and stages 5-8 (audit, GCPO, disbursement, archive) require a confirm step.

## Capabilities

### New Capabilities
- `offboarding-clearance-flow`: per-case clearance state, single next-action guidance, confirm steps on approval stages.

### Modified Capabilities
- `offboarding-dossier-navigation`: queue-aware Prev/Next, consolidated back navigation, modal-aware Esc, post-intake dossier open.

## Impact

- **Files:** `src/routes/offboarding/+page.svelte`, `src/lib/components/offboarding/{ClearanceMatrix,StageActionController,SeparationDirectory,ClearancePipeline,SettlementTopSheet}.svelte`
- **Dependencies:** none. Data is in-memory mock; no API changes.
- **Overlap:** builds on `sticky-bar-case-controls-right` and `fix-sticky-bar-wrapper-width` (sticky bar stays as-is).
