## 1. Restructure banner

- [x] 1.1 In `StageActionController.svelte`, add a derived per-stage `{eyebrow, headline, meta}` (action-first copy for stages 3-8, including stage 3 all-cleared)
- [x] 1.2 Replace header/divider/body markup with icon + text column (eyebrow, headline, meta) + right-aligned actions; remove capsule/pill elements and the explanatory sentence

## 2. Buttons and styling

- [x] 2.1 Make one filled primary button per stage and outline secondary buttons; keep clause numbers only in button labels
- [x] 2.2 Keep the final-stage green/silk styling with light text for the new hierarchy; verify mobile wrapping

## 3. Verify

- [ ] 3.1 Run `npm run check` and ask the user to visually confirm all stages
