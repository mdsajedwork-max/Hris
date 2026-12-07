## 1. State and helpers

- [x] 1.1 In `src/lib/components/offboarding/ClearanceMatrix.svelte`, add `openId` state, `nextUp` derived, and an effect that sets `openId` to next-up on case switch and when the cleared count changes; verify ticking a checkbox does not change `openId` (reads only enroll and cleared count)
- [x] 1.2 Replace `statusOf` with `factOf(dept)` returning tone + collapsed text per spec, plus `toneTile` classes matching NeedsAttention; verify each of the five collapsed-fact cases maps in code

## 2. Accordion rows

- [x] 2.1 Render each row as a header `<button>` (tile, name, responsible, fact, chevron, `aria-expanded`, `id="dept-{id}"`) and a body shown only when open with `transition:slide` 150ms; expanded row gets `bg-inset/50`; verify only one body can render at once
- [x] 2.2 Move checklist, AEFPS radios, HR and Finance explanations into the body; show Authorize only when ready, using `Button` (`primary`/`danger`/`outline`, `size="sm"`); remove disabled buttons and the `btnPrimary` string; verify `onToggleClearance` args and AEFPS remarks are unchanged
- [x] 2.3 Add ArrowUp/ArrowDown focus movement between row headers; verify Enter/Space toggle via native button

## 3. Header rail

- [x] 3.1 Add the unit rail of eight tone tiles in the header with tooltips; clicking sets `openId` and scrolls the row into view; verify tile tones follow `factOf`
- [x] 3.2 Show header cleared count in green when all units are cleared and ensure no row is open then; verify via the all-cleared branch of `nextUp`

## 4. Checks

- [x] 4.1 Run `npm run check` and verify 0 errors, then ask the user to review focus/advance flow, rail jumps, keyboard, dark mode and mobile
