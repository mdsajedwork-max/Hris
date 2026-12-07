## 1. Dot canvas

- [x] 1.1 Add `ui/DotBuild.svelte`, a full-viewport canvas with an `in` timeline (fly, then grow and merge, then fade, about 800 ms, `onphase('card')` at 600 ms) and an `out` timeline (dots appear over the card, then shrink and drift to the origin, about 400 ms, `onphase('done')`). The colour comes from `--primary`, it scales with device pixel ratio, and the loop stops when done. Verify with `npm run check`.

## 2. Modal

- [x] 2.1 Extend `ui/Modal.svelte` with `reveal?: 'dots'` and `onclosed`:
  - origin from `document.activeElement`;
  - the card is mounted at opacity 0 and its rect measured;
  - a `leaving` state keeps it rendered for the dissolve;
  - the content stagger runs through `data-reveal` and a `--i` delay;
  - reduced motion uses a 150 ms fade.

  Without `reveal`, behaviour stays identical. Verify with `npm run check`, and that other modals' code paths are unchanged.

## 3. Course Management modals

- [x] 3.1 `LessonEditor` and `QuestionsModal`: pass `reveal="dots"`; on save call `onsave` then `open = false`; wire `onclosed` to `onclose`. Verify with `npm run check`.
- [x] 3.2 `ModuleList` and the course page: stop clearing the edit state in `onsave`; clear it only in `onclose`. Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors), then ask the user to test:
  - Edit lesson, New lesson, Quiz and Final assessment open from their buttons, then dissolve on Save and on Cancel;
  - Escape mid-build;
  - dark mode;
  - reduced motion.
