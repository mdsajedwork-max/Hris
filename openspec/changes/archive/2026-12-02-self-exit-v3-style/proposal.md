## Why

The four Offboarding role desks moved to Desk Page Pattern v3 in `offboarding-desk-v3-style`, but the employee's own Self exit flow still uses the v2 look: a large custom hero with GlowCta buttons, an amber left panel ("Good to know first", "Your exit", "Needs your attention"), rounded bordered grids and boxes, and loose button pairs. The settlement statement, approval chain and activity list are shared with the desk case views, so an opened case on a desk still mixes v3 sections with inset v2 boxes. This change finishes the module.

## What Changes

- **Overview** (no request yet): the standard hero (title and one sentence), then one panel with a main tab row: "Good to know · 3" and "Your journey · N". "Start exit process" is the primary block at the right end of the row, with "Read documents" as a square neighbour. The heads-up becomes a full-width list, the journey a full-width cell grid. No amber panel, no GlowCta.
- **Apply form**: the amber "Your exit" panel becomes a full-width strip of the four live figures under a one-tab row ("Submit resignation", step N of 3). The stepper, steps and Back / Continue stay. The Review step's cards, the profile fields and the notice summary become full-width cell grids. Exit Desk › Create shares the summary component, so its form drops the amber column too.
- **Tracker**: the hero keeps its green flood and headline but loses its button. Under it, one main tab row: "Needs you · N", "Progress", "Activity · N", with "Update request" as the primary block at the row end while a reviewer's fix is open. "Needs you" opens by default when it has items. The amber attention panel becomes full-width rows; an overdue handover also shows as a red alert strip. Progress holds the stepper and the stage sections; Activity holds the timeline.
- **Stage sections** (exit tasks, clearances, assets, handover, notices, stage facts, payment, documents): full width, square, hairline-divided. Boxes nested inside them (clearance replies, handover fields, claim editor) keep their inset style.
- **Shared sections** (`SettlementStatement`, `ApprovalChain`, `Timeline`): restyled once to full width, so desk case views and the tracker match.
- **Withdraw**: the confirm uses the joined square pair, primary first, in place.
- `AmberPanel`, `GlowCta`, `CellGrid` and `CaseCard` stay in the codebase for L&D and Appraisal; this flow stops using them.

## Capabilities

### New Capabilities
- `self-exit-v3-style`: the look and layout of the employee Self exit flow (overview, apply form, tracker, settlement) and the shared case sections, following Desk Page Pattern v3.

### Modified Capabilities
_None. `offboarding-desk-v3-style` is still an in-flight change; its case views pick up the restyled shared sections with no change to their requirements._

## Impact

- Routes: `offboarding-management/self-exit-process/+page.svelte`, `apply/+page.svelte`; `exit-desk/create/+page.svelte` (form grid only, it shares `SummaryPanel`).
- Components: `self-exit/tracker/*`, `self-exit/form/*`, `self-exit/settlement/*`, `self-exit/tasks/{ExitTasks,ClearanceBoard,AssetList,HandoverForm}`.
- One small new helper for the edge-to-edge class strings. Reuses `ui/tabs` (`mainTab`, `rowAction`), `exit-cases/MainTabs`, `AlertStrip`, `DecisionBar`, `PageHero`.
- No data, workflow, route or behaviour changes.
