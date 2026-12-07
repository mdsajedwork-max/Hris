## Why

Numbers across the app (money amounts, dates, employee codes, score ranges, SLA chips) are set in a monospace font via `font-mono`, which looks out of place next to the Inter body text. The design system defines Inter only and specifies no monospace font. Numbers should use the same font as normal text.

## What Changes

- Remove `font-mono` from every number, date, code and range in the app (about 55 places) so they render in Inter like the surrounding text: Offboarding (Settlement slip, top-sheet, clearance matrix, pipeline, directory, stage controller, intake), Appraisal (grade scale ranges, "How you're scored" card) and the Design System page's data cells.
- Add `tabular-nums` where figures must line up in columns (Settlement slip and top-sheet amounts, grade scale ranges, tables of dates/codes) so digits keep equal widths in Inter.
- **Keep monospace** only for colour codes and code snippets on the Design System page (hex swatch labels such as `#2563EB` and the `<code>` file name). These are colour/code text, not numbers.
- No new font, token or dependency.

## Capabilities

### New Capabilities
- `ui-typography`: numeric text uses the body font; tabular figures where alignment matters.

### Modified Capabilities
<!-- None -->

## Impact

- **Files:** `src/lib/components/offboarding/{SettlementSlipModal,SettlementTopSheet,ClearanceMatrix,ClearancePipeline,StageActionController,SeparationDirectory,SeparationIntakeModal}.svelte`, `src/routes/offboarding/+page.svelte`, `src/lib/components/appraisal/{CycleSummary,admin/CycleSettings}.svelte`, `src/routes/design-system/+page.svelte`.
- **Visual only:** no behavior change. Letter widths differ slightly, so a few chips/badges may change width by a few pixels.
- **Dependencies:** none.
