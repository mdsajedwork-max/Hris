## 1. Structure

- [x] 1.1 Rebuild `Timeline.svelte` as a merged bordered block with hairline-divided rows and the three-column row grid (time, icon, text); verify `npm run check` passes
- [x] 1.2 Add day grouping with slim day labels ("Today", "Yesterday", date) and newest-first order inside each group

## 2. Emphasis and icons

- [x] 2.1 Add Hugeicons per event kind and the left-rule emphasis (primary for unread, amber for fixes, none otherwise) without any pill chips
- [x] 2.2 Apply the large faint time numerals and muted actor line; collapse the time into the actor line below the small breakpoint

## 3. Compactness and motion

- [x] 3.1 Show the latest five events with a "Show earlier activity" / "Show less" control, rendering group labels only for visible rows
- [x] 3.2 Ease new rows in (height + fade) and skip the animation under reduced motion; verify `npm run check` shows 0 errors

## 4. Verification

- [ ] 4.1 Ask the user to review visually (light/dark, mobile, many events, unread and fix rows); the assistant does not browser-test
