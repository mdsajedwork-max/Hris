## Why

The sample cases behind every Offboarding Management screen are stale: they carry old names and values, and their dates were frozen in the browser when the seed first ran. Testers need fresh, realistic data in every desk and stage.

## What Changes

- Replace names, designations, managers, dues and day offsets of the 26 sample cases and the death case in `src/lib/data/exit-cases/seed.ts`. Each case keeps its current state and stage, so every desk and stage stays covered.
- Bump `SEED_VERSION` from 3 to 4 in `src/lib/data/exit-cases/registry.svelte.ts` so browsers reload the new set and re-base dates on today. The employee's own Self-Exit case is kept.
- No behavior, logic or schema change. No Self-Exit data, no new coverage gaps filled (out of scope by request).

## Capabilities

### New Capabilities
None. Data-only change, so the change sets `skip_specs: true`.

### Modified Capabilities
None.

## Impact

- `src/lib/data/exit-cases/seed.ts`, `src/lib/data/exit-cases/registry.svelte.ts` only.
- Browsers with saved `exit-cases-v1` data get the new samples on next load; sample cases changed by testers are replaced.
