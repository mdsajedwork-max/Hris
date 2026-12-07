## Context

See `proposal.md - Why`. The offboarding page in `src/routes/offboarding/+page.svelte` defines `viewMode` state (`'directory' | 'dossier'`). A segmented control in the top-right header allowed toggling between directory and dossier, but opening a dossier contextually from an employee row is the natural workflow.

## Goals / Non-Goals

**Goals:**
- Remove the segmented view mode switcher buttons from the top header in `src/routes/offboarding/+page.svelte`.
- Maintain clean layout alignment of the remaining action buttons (`+ Exit Interview` and `Settlement Top-Sheet`).
- Ensure all existing row-click and "Open Dossier" CTA bindings remain 100% operational.

**Non-Goals:**
- Removing the `viewMode` state or altering the Case Dossier workspace view itself.

## Decisions

### Decision 1: Remove segmented control div while preserving action buttons
- **Choice**: Delete the `<div class="h-9 p-0.5 rounded-lg bg-inset border border-border-default ...">` block containing the two tab buttons in `src/routes/offboarding/+page.svelte`.
- **Rationale**: Removes visual clutter and prevents a confusing empty dossier state.

## Risks / Trade-offs

- None; users navigate into dossiers via table records and navigate back via existing return buttons.
