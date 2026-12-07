## Why

The offboarding page's case header and 7-step SOP stepper (`ClearancePipeline`) take about 230px: an outer bordered card, a divider, pill badges, and seven bordered cards each with a chip, icon, name, owner and date. It is not the focus of the page, yet it pushes the clearance matrix and settlement sidebar down and adds visual noise.

## What Changes

- Merge the employee info and the stepper into one flat, compact block with no outer card, border or divider.
- Employee header: solid-colour initials avatar, bold name, plain muted employee code, status as a coloured dot plus plain text (no pill), one muted meta line (designation, department, unit, last working day).
- Quick actions ("Top-Sheet", "Exit Interview") become quiet icon-and-text actions with no border or box; the Exit Interview status dot stays.
- Replace the seven step cards with a single progress line of seven dots with short labels beneath (Resign, HR, Clearance, Top-Sheet, IAC, GCPO, Pay). Done = solid green check, current = larger with soft ring, upcoming = hollow grey; line is green up to the current step.
- Only the current step also shows its owner; full name, owner and date appear on hover/tooltip. The long SOP title moves to a tooltip.
- Target height roughly 110px (from about 230px). No capsule styling anywhere in this block.

## Capabilities

### New Capabilities
- `offboarding-case-header`: Layout and content rules for the compact case header and SOP progress line.

### Modified Capabilities

## Impact

- `src/lib/components/offboarding/ClearancePipeline.svelte` (markup and classes only; props and callbacks unchanged).
- Possibly a short-label field or derived map for the seven stage names (no data-model change).
- No new dependencies.
