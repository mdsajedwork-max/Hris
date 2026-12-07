## 1. Content

- [x] 1.1 Create `src/lib/data/exitProcessContent.ts` exporting typed `HEADS_UP` (3 items) and `EXIT_STEPS` (7 steps: number, title, description, owner, `needsAction`, covered SOP step keys); verify `npm run check` passes
- [x] 1.2 Write friendly, approximate-timing copy per the spec (no guaranteed dates) and verify no step text states a fixed duration

## 2. Page

- [x] 2.1 Build the hero (elevated `Card`, purpose heading, reassurance line, primary `lg` "Start Exit Process" `Button`) in `exit-process/+page.svelte`; verify it matches the hero requirement
- [x] 2.2 Add shared CTA handler with local `$state` "coming soon" notice, used by hero and bottom CTA; verify both call the same function and navigate nowhere
- [x] 2.3 Add the "Good to know first" amber strip using `status-late*` tokens and `Info`/`Clock` icons; verify no red styling is used
- [x] 2.4 Add the roadmap: horizontal 7-node track at `lg+`, vertical dotted-line list below; "Action from you" `Badge` only on steps with `needsAction`
- [x] 2.5 Add help section (HR contact `inset` Card) with secondary `soft` CTA; verify semantic heading order (one `h1`, `h2` per section)

## 3. Verification

- [x] 3.1 Run `npm run check` and confirm 0 errors and 0 warnings
- [ ] 3.2 Ask the user to review the page visually in light/dark and mobile widths (no browser testing by the assistant)
