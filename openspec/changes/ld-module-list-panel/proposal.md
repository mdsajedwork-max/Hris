## Why

The course outline beside the video (and on the course page) is broken into one card per module, with inset, rounded rows. It reads as many small boxes instead of one outline.

## What Changes

- The outline becomes **one solid panel**: a single border with rounded outer corners and hairline dividers between sections.
- Modules stay expandable; each module header becomes a section row (light grey) inside the panel.
- List rows (lessons, quizzes, pre-test, final test, feedback) run **edge to edge** with no side margin and **no rounded corners**.
- The active row has a light blue background, blue text and a 3px blue bar on its left edge (matching the active tab bar).
- Same look on the course page Modules list and beside the player (assumption: one component, one style).

## Capabilities

### New Capabilities
- `ld-module-list-panel`: the look of the e-learning course outline.

### Modified Capabilities

## Impact

- `src/lib/components/learning-development/learn/ModuleList.svelte` only (markup and classes). No logic or data changes.
