## 1. Background

- [x] 1.1 In `SilkBackground.svelte` (or the prop passed from the banner), switch the silk colour to emerald-700 (`#047857`) and adjust `PATTERN_FLOOR`/sheen so the brightest fold keeps >= 4.5:1 with white text

## 2. Text and icon

- [x] 2.1 Increase final-stage type scale (headline base/lg extra-bold, meta xs at 90% white, eyebrow 11px bold at 90% white) and add the subtle dark-green text shadow
- [x] 2.2 Restyle the final-stage icon chip: solid white, deep-green icon, 40px, soft shadow

## 3. CTAs and copy

- [x] 3.1 Reword final-stage headline to "Case closed. Archive the file."
- [x] 3.2 Make "Archive File (Clause 6.5)" the solid-white primary (h-10, deep-green bold text, icon, shadow) and "View Executed Voucher" the outlined ghost secondary; keep handlers unchanged

## 4. Verify

- [ ] 4.1 Run `npm run check` and ask the user to visually confirm readability and CTA clarity
