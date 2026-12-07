## 1. Progress ring

- [x] 1.1 Create `src/lib/components/offboarding/ProgressRing.svelte` (props `done`, `total`, `size`, `complete`, optional centre text) using two SVG circles with butt line caps; verify it type-checks with `npm run check`

## 2. Case details (bottom half)

- [x] 2.1 Rebuild `ClearancePipeline.svelte` as the card's bottom half: `rounded-b-xl` with a top hairline border, identity with name at `text-lg font-black`, muted meta line, the 40px ring with current stage, next stage and "N/M units cleared" hint, and existing Top-Sheet / Exit Interview actions; verify the segmented bar markup is gone
- [x] 2.2 Show "Settled" in green with a full green ring when all stages are complete, and add the ring tooltip with SOP reference and stage statuses; verify by reading the derivations and `title` strings

## 3. Sticky bar integration

- [x] 3.1 In `src/routes/offboarding/+page.svelte`, keep the sticky bar and `ClearancePipeline` as siblings with the gap removed (`mb-0` on the sticky bar); at rest give the sticky bar `rounded-t-xl border-b-0`, keep the existing stuck classes untouched; verify the sentinel, observer and `stuck` logic are unchanged
- [x] 3.2 Quiet the Return control and case position styling so they are visually weaker than the employee name; verify Esc hint and handlers still work in code
- [x] 3.3 Add the stuck-only middle slot (employee name + 20px ring) that is always rendered with fixed height and fades via opacity on `stuck`; hide case position below `md` and the mini ring below `sm`; verify no conditional rendering changes row height

## 4. Checks

- [x] 4.1 Run `npm run check` and verify 0 errors, then ask the user to review the resting card, the stuck bar while scrolling, dark mode and mobile
