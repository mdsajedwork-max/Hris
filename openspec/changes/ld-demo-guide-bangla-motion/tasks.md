Order: every task leaves `npm run check` and the self-check green.

## 1. Language

- [x] 1.1 Add `guide/i18n.ts` (UI strings, Bangla digits) and make every guide text `{ en, bn }` in `steps.ts` (titles, texts, action labels, `ACTS`, `AS_LABEL`, role cards), with the Bangla written per the glossary (design 1, 3). Add `guide.lang` and `setLang`, persisted. Verify with self-check asserts:
  - every step, act, role and card has non-empty `en` and `bn`, and the `bn` text contains Bangla letters;
  - `digits(28, 'bn') === '২৮'`.
- [x] 1.2 Load Noto Sans Bengali in `app.html`. Add the EN | বাং toggle to the bubble header and the dev simulator's Guide row, `lang` on the overlay, and the Bangla font stack in Bangla (design 2). Verify `npm run check` passes.

## 2. Motion

- [x] 2.1 Make the spotlight and bubble follow a `Spring`, add the landing glow, the step and card pops, and the text and language crossfades (design 4). Verify `npm run check` passes.
- [x] 2.2 Add the button micro-interactions (hover, press, spinner, check, then advance), the error shake, the progress bar and act dots, the sliding toggle pill, the start fade, the end shrink towards the corner, and reduced motion (design 4). Verify `npm run check` passes.

## 3. Checks

- [x] 3.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 3.2 Browser check by the user:
  - play the guide in English and switch to বাং midway: the text changes and the step stays the same;
  - replay and see it start in Bangla;
  - watch the spotlight glide and settle, the glow, the bubble pop, the action spinner and check, and the progress and act dots;
  - turn on reduce motion in the system and see it go instant.
