## Why

On the new silk background the final-stage banner text, icon and buttons lack punch: white on the current bright green (`#10b981`) is about 2.5:1 contrast (below the 4.5:1 minimum for small text), type is small and faded, the icon chip is pale, and the headline names two goals so the primary action is unclear.

## What Changes

- Deepen the silk base green (emerald-700 range, folds lifting toward emerald-500) so white text reaches at least 4.5:1 everywhere on the banner.
- Increase the type scale: headline 16-18px extra-bold, meta 12px at 85-90% white, eyebrow 11px bold at 90% white; add a faint dark-green text shadow.
- Make the icon a solid white rounded chip with a green icon and soft shadow.
- Rework the CTAs: a single solid-white primary (taller, deep-green bold text, icon, soft shadow) and an outlined ghost secondary; primary is the action that closes the case.
- Reword the final-stage headline to a single goal: "Case closed. Archive the file."
- Assumption (from the exploration recommendation): the final-stage goal is archiving the file, so "Archive File" is primary and "View Executed Voucher" is secondary. Swap if preferred.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offboarding-final-stage-banner`: adds readability, icon and CTA-hierarchy requirements to the final-stage banner (spec introduced by `offboarding-final-banner-silk` / `offboarding-banner-webgl-silk`).

## Impact

- `src/lib/components/offboarding/StageActionController.svelte` (final-stage classes and copy).
- `src/lib/components/offboarding/SilkBackground.svelte` (green colour constant, fold range if needed).
- No data or dependency changes.
