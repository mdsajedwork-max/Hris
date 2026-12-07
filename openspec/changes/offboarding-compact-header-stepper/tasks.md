## 1. Compact header

- [x] 1.1 In `ClearancePipeline.svelte`, remove the outer card/border and divider; lay out avatar, name, plain-text code and dot-plus-text status in row 1 and the muted meta line (with last working day) in row 2
- [x] 1.2 Turn Top-Sheet and Exit Interview into borderless icon-and-text actions on the right, keeping the Exit Interview submitted/pending dot

## 2. Dot progress line

- [x] 2.1 Replace the seven cards and the long SOP title with a seven-column dot-and-line stepper (done solid green with check, current larger with soft ring, upcoming hollow grey, continuous green-to-current line)
- [x] 2.2 Add short labels per stage id (with full-name fallback), show the owner only for the current step, and add `title` tooltips (full name, owner, date; SOP reference on the container)
- [x] 2.3 Handle narrow screens: show only the current label, no horizontal overflow

## 3. Verify

- [ ] 3.1 Run `npm run check` and ask the user to visually confirm height, hierarchy and that no capsules remain
