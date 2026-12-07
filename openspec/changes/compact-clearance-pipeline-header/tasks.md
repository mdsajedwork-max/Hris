## 1. Card container

- [x] 1.1 In `src/lib/components/offboarding/ClearancePipeline.svelte`, wrap the block in one `rounded-xl border bg-surface` card matching neighbouring cards, with identity zone `px-4 py-3` and a hairline `border-t` above the rail; verify no inner bordered/shaded sub-panels exist in the markup
- [x] 1.2 Keep identity row content (avatar, name, code, dot+text status, muted meta line) and borderless Top-Sheet / Exit Interview actions unchanged; verify props and handlers are untouched

## 2. Tab-rail stepper

- [x] 2.1 Replace the dot/connector grid with a row of seven columns, each a 2px square-ended top bar plus `01`–`07` number and short label; remove the circle, check-icon and connector spans; verify no `rounded-full` remains on step elements
- [x] 2.2 Apply state colours (completed green bar + secondary text, current primary bar + bold primary text + owner caption, upcoming grey bar + muted text); verify all-complete records show seven green bars and no emphasised step
- [x] 2.3 Keep per-step `title` (name · owner · date) and SOP reference `title` on the rail wrapper; verify both strings are present in the markup

## 3. Responsive and checks

- [x] 3.1 Make the rail `overflow-x-auto` with a per-step `min-w`, remove `hidden sm:block` label hiding; verify at narrow width steps scroll inside the card without page overflow
- [x] 3.2 Run `npm run check` and verify it passes with no new errors, then ask the user to review desktop height (~110px or less), light/dark contrast and mobile layout

## 4. Revision: current-stage focus

- [x] 4.1 Rebuild `ClearancePipeline.svelte` as a single-row card (identity | progress | icon actions) with the current-stage headline, progress hint, next stage and seven square segments; verify with `npm run check`
- [x] 4.2 Fill the clearance segment by cleared units and show "Settled" when all stages complete; verify logic in the component derivations
- [ ] 4.3 User reviews desktop, dark mode and mobile layout
