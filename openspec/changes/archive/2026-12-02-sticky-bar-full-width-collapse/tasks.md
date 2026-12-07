## 1. Intersection Observer Setup

- [x] 1.1 Add a sentinel div (zero-height, absolute positioned) just above the sticky bar in `src/routes/offboarding/+page.svelte`. Verify the sentinel element exists in the DOM above the action bar.
- [x] 1.2 Create a `stuck` boolean state variable initialized to `false`. Verify the variable is declared with `$state(false)`.
- [x] 1.3 Set up an `IntersectionObserver` on the sentinel with `rootMargin: '-60px 0px 0px 0px'` that sets `stuck = !entry.isIntersecting`. Verify the observer is created in `$effect` and cleaned up on destroy.

## 2. Conditional Classes & Full-Width Collapse

- [x] 2.1 Add conditional classes to the sticky bar: when `stuck` is true, apply `rounded-none border-0 border-b border-border-default/90 shadow-none px-0 py-3`; when false, keep `rounded-xl border border-border-default/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-4`. Verify by scrolling the dossier and confirming the bar loses rounded corners and side padding when stuck.
- [x] 2.2 Add `transition-all duration-200 ease-in-out` to the sticky bar element. Verify the transition is smooth when toggling between states.
- [x] 2.3 Wrap the bar's inner content in a div with `max-w-[1400px] mx-auto px-4 w-full` that only applies when `stuck` is true. Verify the content stays centered on wide screens when the bar is stuck.

## 3. Integration & Verification

- [x] 3.1 Test the full flow: scroll down to trigger stuck state, confirm the bar collapses to full-width with bottom border and constrained content. Verify visually in the browser.
- [x] 3.2 Test scrolling back up: confirm the bar returns to its card appearance with rounded corners and padding. Verify visually in the browser.
- [x] 3.3 Run `npm run check` to ensure no type errors. Verify the command completes successfully.
- [x] 3.4 Run `npm run build` to ensure production build succeeds. Verify the build completes without errors.
