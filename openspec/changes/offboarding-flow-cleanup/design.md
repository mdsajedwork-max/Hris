## Context

`+page.svelte` owns `records`, `selectedEnroll`, `viewMode` and modal flags. The visible queue (filters, order) lives inside `SeparationDirectory` as `filteredRecords`. Checklist state is local `$state` in `ClearanceMatrix`. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** fix the listed defects; reduce duplicate entry points; keep the current visual design.

**Non-Goals:** real backend/persistence, role-based permissions, redesign of the stepper or settlement math.

## Decisions

### Decision 1: Lift the visible queue to the page
`SeparationDirectory` reports its ordered visible enrolls (bindable prop or callback); the page stores it and uses it for Prev/Next and "Case X of Y". Fall back to all records if empty or the open case isn't in it. Alternative (moving all filter state to the page) is a larger refactor.

### Decision 2: Persist checklist ticks on the record
The spec requires ticks to survive switching cases, so store checks on the record (`record.checklist`) instead of component state. Keying `ClearanceMatrix` by case would fix the leak but lose ticks on return.

### Decision 3: Modal-aware Esc
The Esc handler returns early when any modal flag is open; each modal keeps closing itself.

### Decision 4: Scope header actions to the dossier
Render header Exit Interview / Top-Sheet only when `viewMode === 'dossier'`.

### Decision 5: One shared confirm dialog
A small reusable confirm modal serves stages 5-8 and archive; no new dependency.

## Risks / Trade-offs

- [Queue prop adds coupling] → single one-way callback with fallback to all records.
- [Removing FAB/bottom bar] → sticky bar and Esc remain; low risk.
- [Enabling Clear sooner removes a click] → Clear stays an explicit action; only its gating changes.
