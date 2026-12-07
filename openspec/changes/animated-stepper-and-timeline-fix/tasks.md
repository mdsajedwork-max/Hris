## 1. Stepper layout

- [x] 1.1 Rework `ui/Stepper.svelte` to position circles by state (done stack left, upcoming stack right, current aligned over the title) with CSS-variable overlap and size; verify `npm run check` passes
- [x] 1.2 Add `title` and `subtitle` props and render them under the current circle without a separate label; keep the returned amber "!" state and `aria-current`
- [x] 1.3 Add the connector line between the stacks behind the current circle; verify it does not overlap circle text

## 2. Motion and interaction

- [x] 2.1 Add the eased `left` transition (about 450ms) and verify advancing and going back both move the right circles by reading the position logic
- [x] 2.2 Add hover/focus fan-out of each stack with step names while spread, correct z-order, and accessible names containing step name and state
- [x] 2.3 Honour `prefers-reduced-motion` by disabling transitions; verify `npm run check` shows 0 errors

## 3. Consumers

- [x] 3.1 Update `apply/+page.svelte` to pass title and subtitle to `Stepper` and remove its duplicate heading
- [x] 3.2 Update `Tracker.svelte` to pass the stage title/subtitle to `Stepper` and remove the duplicate heading in `StageDetail` where it repeats

## 4. Timeline fix

- [x] 4.1 Rework `NoticeTimeline.svelte`: inset end markers, left-align the first label, right-align the last, centre the middle label
- [x] 4.2 Flip the middle label above the line when it would collide with an end label; wrap labels at narrow widths; verify `npm run check` passes

## 5. Verification

- [ ] 5.1 Ask the user to review visually (light/dark, short and long notice periods, mobile) and try Continue/Back and the stack hover; the assistant does not browser-test
