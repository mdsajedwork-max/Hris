## Why

The "Lifecycle Complete (Disbursed)" banner on the offboarding page is a pale mint card inset from the page edges with rounded corners. It feels weak for the terminal, successful state of the SOP. A full-bleed, solid green banner with a subtle living background gives the completion state a clear, confident identity.

## What Changes

- When the active stage is the final one (stage 8, Disbursed), the banner renders with a solid green background instead of the pale tint.
- The final-stage banner is full-bleed: no side margin (breaks out of the page's horizontal padding), no rounded corners, no side borders.
- A slow, low-contrast silk-like wave of light drifts across the green background, pure CSS, behind the content.
- Text, icon chip, status pill and buttons in the final-stage banner are restyled for contrast on green (white / translucent-white).
- The animation is disabled for users with `prefers-reduced-motion`.
- Stages 3-7 keep their current look (amber / indigo / primary tints, rounded, inset).

## Capabilities

### New Capabilities
- `offboarding-final-stage-banner`: Visual and motion requirements for the offboarding stage banner when the case is fully disbursed.

### Modified Capabilities

## Impact

- `src/lib/components/offboarding/StageActionController.svelte` (final-stage classes, animated layers, scoped keyframes).
- `src/routes/offboarding/+page.svelte` only if the full-bleed breakout must be applied outside the component.
- No data, API or dependency changes.
