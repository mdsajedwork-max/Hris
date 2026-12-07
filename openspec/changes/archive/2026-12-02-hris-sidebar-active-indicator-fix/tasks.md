## 1. Indicator Bar Scoping & Layout Refinement

- [x] 1.1 Isolate the `Self Service` row into its own relative button wrapper and constrain the indicator bar height to `h-[40px]` flush at the left boundary
- [x] 1.2 Position the submenu container below the button wrapper so expanded child items do not extend the indicator bar
- [x] 1.3 Verify compiler and diagnostic health with `npm run check`

## 2. Visual Regression Verification

- [x] 2.1 Verify in the live browser that the indicator bar stops cleanly at the bottom of the `Self Service` row pill and does not extend down into the children
