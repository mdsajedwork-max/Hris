## Context

See `proposal.md` for background and motivation. The offboarding workspace at `/offboarding` renders the 8-department clearance matrix via `ClearanceMatrix.svelte`. Currently, any card can be authorized via a single click, ignoring active financial liabilities (AEFPS grocery balance ৳ 3,200), mandatory exit interviews (Clause 3.3), and sequential department dependencies (Finance awaiting upstream units).

## Goals / Non-Goals

**Goals:**
- Provide contextual inline action barriers on individual clearance cards (Option B).
- Implement interactive dues resolution picker on cards with financial liabilities (AEFPS), with options to deduct from settlement or mark cash receipt.
- Implement prerequisite gating on the HR card that directs to the Exit Interview Modal when incomplete.
- Implement upstream dependency lock on Finance & Accounts, disabling authorization until all other 7 departments are cleared.
- Add realistic dummy checklists for physical asset recovery (Admin: ID badge surrender; IT: laptop inspection & email deactivation).

**Non-Goals:**
- Complex backend accounting ledger integrations or external payment gateway integrations (purely client-side dummy flow as confirmed by user).
- Modifying non-offboarding routes or global layouts.

## Decisions

### Decision 1: Inline Card Expansion vs. Global Modal
- **Choice**: Inline contextual action barriers inside each department card (Option B).
- **Rationale**: Direct user request. Keeps interaction snappy and focused on the matrix without nesting unnecessary modals.
- **Alternative Considered**: Option A (a global authorization popover for every card), rejected as it introduces unnecessary modal friction for routine clearances.

### Decision 2: Reactive Prerequisite Evaluation
- **Choice**: Derive clearance availability reactively using Svelte 5 `$derived` state:
  - `isExitInterviewDone = $derived(record.exitInterviewSubmitted)`
  - `isFinanceUnlocked = $derived(operationalClearances.every(c => c.status === 'Cleared'))`
- **Rationale**: Ensures that as soon as an upstream action is taken (e.g. user completes the Exit Interview Modal or authorizes AEFPS), downstream cards immediately unlock without manual refreshes.

### Decision 3: Department-Specific Interactive Controls
- **AEFPS Card**: Displays a radio toggle between *"Deduct from final settlement"* and *"Cash / Money receipt received"*. Authorize button reads *"Confirm Resolution & Authorize →"*.
- **HR Card**: When `exitInterviewSubmitted` is false, button displays *"Complete Exit Interview First"* and dispatches `onRequestExitInterview`. When submitted, button unlocks to *"Authorize HR Clearance ✓"*.
- **Admin & IT Cards**: Render small inline check items (e.g., ID Badge, Hardware Inspection). Checkboxes are tracked in component state; the authorize button remains disabled until all items are checked.
- **Finance Card**: Displays a locked state badge and explanatory note if any other department is uncleared. Unlocks into a primary action once all 7 units reach `Cleared`.

## Risks / Trade-offs

- **[Risk] User gets confused if Finance button is disabled without clear feedback** → **Mitigation**: Display an explicit lock badge (`Locked: Awaiting AEFPS 🔒`) and explanatory helper text listing the blocking departments.
- **[Risk] Demo friction if tester wants to quickly test all stages** → **Mitigation**: The top `StageActionController` still retains the "Fast-Clear Remaining (Demo)" shortcut for rapid end-to-end testing when needed.
