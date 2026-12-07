## Why

The Course Management modals (Edit lesson, a module's Quiz, and the Final assessment) open with a plain pop-in. The L&D and offboarding screens already have a signature motion: the blue dot matrix on the heroes, and the dot flood when something is saved. Building these modals out of the same dots makes opening them feel deliberate and on-brand.

## What Changes

- An opt-in **dot build** reveal on the shared `ui/Modal` (`reveal="dots"`). Modals without it are unchanged (12 usages across the app).
- **Opening (full build every time, about 1.1 s):**
  1. A white dot matrix sweeps over the modal's area from its bottom-right corner to its top-left.
  2. Behind the front, the dots swell until they merge into a solid card (the hero flood idea).
  3. The card settles to its normal surface and border while the backdrop fades in.
  4. The header, then each field, rises and fades in one after another.
- **Closing (about 0.5 s):** the content fades out and the card breaks apart into shrinking dots, from its top-left corner to its bottom-right. The modal is removed only after this finishes, including after Save.
- Escape, the close button and the backdrop work from the very start of the build.
- **Reduced motion:** a plain fade (about 150 ms) instead of the dots.
- Applied to `LessonEditor` and `QuestionsModal`, which covers Edit lesson, New lesson, the module quiz and the final assessment.

## Capabilities

### New Capabilities
- `ld-modal-dot-build`: the dot-build open and dissolve close for the Course Management modals, and its reduced-motion fallback.

### Modified Capabilities
_None._

## Impact

- `src/lib/components/ui/Modal.svelte` (new optional `reveal` and `onclosed` props, and a leaving state)
- New `src/lib/components/ui/DotBuild.svelte` (canvas overlay)
- `src/lib/components/learning-development/content/LessonEditor.svelte`, `QuestionsModal.svelte`, `ModuleList.svelte`, and `src/routes/learning-development/course-management/+page.svelte` (close via the modal so the dissolve plays)
- No new dependencies.
