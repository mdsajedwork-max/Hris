## 1. Merge sections

- [x] 1.1 In `exit-process/+page.svelte`, wrap heads-up and journey in one `grid lg:grid-cols-[320px_1fr]` section; verify `npm run check` passes
- [x] 1.2 Convert the heads-up items to a vertical stack in an amber panel and add a static, `aria-hidden` dot-matrix corner (no animation)

## 2. Journey grid and cards

- [x] 2.1 Change the steps list to `sm:grid-cols-2 xl:grid-cols-4` and make step 7 `sm:col-span-2`; verify no empty cell at 2 and 4 columns
- [x] 2.2 Restyle step cards: large faint number, bold title, description, owner, "Action from you" tag only on action steps
- [x] 2.3 Keep the "Need help?" card as a separate footer outside the grid; verify `npm run check` shows 0 errors

## 3. Verification

- [ ] 3.1 Ask the user to review visually (light/dark, tablet, mobile); the assistant does not browser-test
