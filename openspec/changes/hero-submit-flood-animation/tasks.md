## 1. Flood rendering

- [x] 1.1 Add an optional `flood` prop (0 to 1) to `DotRipple.svelte` that grows dots by distance from the bottom-right corner relative to a moving front until they overlap; pause the pointer wake while active; verify `npm run check` passes
- [x] 1.2 Add a way to fade the canvas dots out when the success state begins (e.g. a `hidden` prop or opacity transition); verify it compiles

## 2. Submit flow

- [x] 2.1 Change `resignation.submit()` to return `{ reference, resubmitted }` without navigation; update the apply page to handle the result
- [x] 2.2 Add the page state machine (`idle -> flooding -> done`) with a `Tween` for `flood` (about 1500ms, eased), a short hold, and disabling the Submit button once pressed

## 3. Hero visuals

- [x] 3.1 Switch the hero card background to blue as the front completes, then cross-fade to the success green (`#059669`); invert text and controls to white as the front passes the text
- [x] 3.2 Show the final content: "Request submitted" or "Request updated", reference number (semi-bold) and a **Track my request** button that opens the tracker; no auto redirect
- [x] 3.3 Honour reduced motion (jump straight to the success state) and add an `aria-live` status announcement; verify `npm run check` shows 0 errors

## 4. Verification

- [ ] 4.1 Ask the user to review visually (light/dark, mobile, normal submit and resubmit after a fix); the assistant does not browser-test
