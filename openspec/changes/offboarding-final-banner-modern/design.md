## Context

The final-stage banner (stage 8) renders icon, eyebrow/headline/meta and two buttons over `SilkBackground` (green `#10b981`, shader-based). Current content uses a translucent square icon chip, 10-11px 75%-white small text, and an outlined translucent secondary button. The app font is Inter (Google Fonts link in `app.html`). White on `#10b981` is about 2.5:1, and the background must not change, so legibility must come from type size/weight, shadow and button design.

## Goals / Non-Goals

**Goals:**
- Modern look: distinctive headline typeface, illustrated colourful icon, bold CTAs.
- Clear goal: one headline goal and one dominant primary action.

**Non-Goals:**
- Any change to `SilkBackground`, background colour, speed or contrast.
- Restyling stages 3-7 (assumption: "this section" means the green final banner).
- New npm dependencies or icon libraries.

## Decisions

### Decision 1: Plus Jakarta Sans for the headline only
Add `family=Plus+Jakarta+Sans:wght@700;800` to the existing Google Fonts request in `app.html` (`display=swap`). Apply via an inline `font-family` (or scoped class) on the final-stage headline only. Eyebrow and meta stay Inter so numbers keep the body font (per the earlier numbers-font change). Headline ~20px, extrabold, tight tracking, white, with `text-shadow: 0 1px 3px rgb(0 60 30 / .4)`. Meta ~12px white/90, eyebrow ~11px bold white/90 uppercase tracking.

### Decision 2: Custom inline SVG seal, no library
New `CompletionSeal.svelte` (~48px): scalloped gold gradient seal (amber 300 to 500), white check stroke, two coral ribbon tails, small highlight and a soft drop shadow, slightly rotated (-6deg). No border/box. `aria-hidden` (decorative; headline carries meaning). Alternative considered: Fluent Emoji 3D assets (MIT) via static files; rejected for extra assets and inconsistent palette.

### Decision 3: Flat deep-green primary, text-link secondary (revised after review)
Primary: deep-green (`emerald-900`) pill, white bold text, `h-10`, arrow in a lighter circle on the right, one static soft shadow, hover darkens only (no lift/glow), white focus ring. Secondary: plain white text link with printer icon, underline on hover, no box or border. Labels are short ("Archive file", "View voucher"); the clause number moves to the tooltip. Primary stays on the right. Gold is dropped; the seal is the only gold accent.

### Decision 4: One goal in copy
Headline is goal-first ("Case closed. Archive the file" if archive is primary, per user decision); primary button = the action that achieves it; the other action is secondary.

## Risks / Trade-offs

- Extra font request adds a small load cost (two weights, display=swap); headline falls back to Inter.
- Gold primary introduces a second brand-ish colour in this section only; intentional for contrast with green.
- Legibility relies on size/weight/shadow because the background is fixed; if still weak, the next lever is a local text scrim (would need a separate decision since it touches the background area).
