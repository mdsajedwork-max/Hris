## Why

Teach › Submissions still uses the old pill tabs, a rounded boxed list and a plain form, unlike the redesigned Learn pages.

## What Changes

- Main tabs in the Learn style (56px, square, light blue with a bottom bar, icon and count), flush under the hero.
- The list flush edge to edge with hairlines and alternating rows; each row shows the learner's initials, course and lesson, date and a status chip.
- The opened submission: a title band (eyebrow, learner, status chip), the brief and the answer as flush hairline sections, and grading as a flush bottom bar with square Pass / Fail / Return buttons; the result band green or red like the quiz result.

## Capabilities

### New Capabilities
- `ld-submissions-style`: Submissions page in the Learn page style.

### Modified Capabilities

## Impact

- `routes/learning-development/teach/submissions/+page.svelte` only. No data changes.
