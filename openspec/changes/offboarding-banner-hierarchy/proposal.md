## Why

The offboarding stage banner gives users no clear starting point: a capsule label, stage name, owner line, bold message and muted explanation all compete at similar weight, and the stage name repeats the message. Users cannot tell at a glance what to do next.

## What Changes

- Restructure the banner (all stages 3-8) into a fixed three-level hierarchy: eyebrow (step), action-first headline, single muted meta line, with actions on the right.
- Remove capsule/pill styling (stage label, SLA chip, "Disbursed on" pill).
- Remove the divider line and the second explanatory sentence; keep clause numbers only in button labels.
- One filled primary button per stage; secondary actions are outlined.
- Headlines are action-first ("Verify 3 pending clearances", "Confirm cheque payout"); status facts move to the meta line.
- Applies on top of the green final-stage treatment from `offboarding-final-banner-silk`.

## Capabilities

### New Capabilities
- `offboarding-stage-banner`: Content hierarchy and layout rules for the offboarding stage banner across all stages.

### Modified Capabilities

## Impact

- `src/lib/components/offboarding/StageActionController.svelte` (markup and copy for all stages).
- No data, API or dependency changes.
