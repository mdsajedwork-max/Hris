## Why

The flattened Department Clearance list shows all eight units expanded at equal weight: the same "Awaiting sign-off / Pending · 2d SLA / 0/N checks done" text repeats on every row, seven disabled Authorize buttons sit idle, and nothing signals where to act next. It is clean but static, runs to ~1100px, and does not feel interactive or aligned with the app's other list patterns.

## What Changes

- Turn the department list into a **focus accordion**: one row expanded at a time; all others collapse to a single ~44px summary line.
- Auto-expand the **next actionable** department (first pending, non-locked unit) on load and after each authorization.
- Collapsed rows show **one key fact** only (cleared date, dues amount, checks remaining, exit interview needed, locked count).
- **No disabled buttons**: the Authorize action appears only when the unit is ready; gated states show their own call to action (resolve dues, fill exit interview) or a lock note.
- Add a **unit rail** in the section header: eight status-toned icon tiles (same tile style as the appraisal Needs Attention list) that jump to and expand a unit.
- Use the design-system `Button` primitive (`primary`, `danger`, `soft`/`outline`) and status tokens instead of hand-rolled button classes.
- Light motion: expand/collapse slide (~150ms), checkbox tick feedback, rail tile tone change on clear.
- Keyboard: Up/Down moves between rows, Enter/Space toggles expansion.
- Behaviour kept: any-order authorization (only Finance is gated on upstream units), per-case checklist persistence, AEFPS resolution remarks, HR exit-interview gate.

## Capabilities

### New Capabilities
- `offboarding-clearance-matrix`: Interactive department clearance list in the offboarding dossier — accordion focus, unit rail, per-unit gates and actions.

### Modified Capabilities
<!-- none in openspec/specs/ -->

## Impact

- `src/lib/components/offboarding/ClearanceMatrix.svelte` (template, local UI state for the expanded row; props unchanged).
- Reuses `src/lib/components/ui/Button.svelte`; no new dependencies (Svelte `slide` transition is built in).
- No data, API or page changes; `handleToggleClearance` in `src/routes/offboarding/+page.svelte` is untouched.
- Assumption: departments remain authorizable in any order; "next up" guides rather than enforces (user did not choose; recommended default).
