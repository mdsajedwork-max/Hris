## Why

On the new silk background, the final-stage banner content still looks like generic admin UI: a pale bordered icon box, small thin text, and a translucent outlined secondary button. White text on the bright green is also low-contrast. The banner needs a more modern, expressive identity with a clear goal and a call to action that stands out.

## What Changes

- Final-stage (Disbursed) banner content only; the silk background is explicitly unchanged.
- Replace the bordered outlined icon box with a colourful illustrated "completed" seal (custom inline SVG: gold seal, white check, coral ribbon tails, soft shadow).
- Use a more modern display typeface (Plus Jakarta Sans) for the headline, larger and heavier, with a soft text shadow for legibility on the green; keep Inter for eyebrow/meta so numbers stay consistent with the body font.
- Remove outlined/bordered styling in this section: no bordered icon box, no outlined secondary button.
- Primary CTA becomes a warm gold gradient button (complementary to green) with deep-green bold text, larger size, soft shadow and hover lift; secondary CTA becomes a borderless frosted-glass button with white text.
- Headline states one clear goal; the primary button is the action that achieves it.

## Capabilities

### New Capabilities
- `offboarding-final-stage-banner`: Adds content-styling requirements (typeface, illustrated icon, CTA prominence) on top of the background requirements from the silk changes.

### Modified Capabilities

## Impact

- `src/app.html`: add Plus Jakarta Sans to the Google Fonts request.
- New: `src/lib/components/offboarding/CompletionSeal.svelte` (inline SVG illustration).
- `src/lib/components/offboarding/StageActionController.svelte`: final-stage text, icon and button markup/classes only.
- `SilkBackground.svelte` and the green banner background: untouched.
