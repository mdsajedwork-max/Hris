## Context

In `Sidebar.svelte`, the expanded sub-items tree container under `Self Service` has `ml-7 pl-3`, but omits `mr-3`. As a result, its child buttons (`w-full`) extend 12px beyond the right boundary established by top-level items (`Dashboard`, `Self Service`), causing visual bulging against the sidebar border and misaligning the chevron indicator icons. See `proposal.md` for full motivation.

## Goals / Non-Goals

**Goals:**
- Apply `mr-3` (12px) right margin to the `Self Service` sub-items tree container.
- Ensure nested sub-tree containers (`Leave & Movement`, `TA/DA`, `Payslips`) terminate flush with the parent right boundary (`mr-0`).
- Ensure all right-aligned chevron icons (`ChevronDown`) align vertically in a single straight column.
- Guarantee an equal 12px right margin across all menu rows in the sidebar.

**Non-Goals:**
- Changing accordion toggle functionality or routing paths.
- Changing left-hand indicator bar behavior or icons.

## Decisions

### Decision 1: Add `mr-3` to Level-1 Sub-Tree Container
- **Choice**: Add `mr-3` to the sub-items wrapper:
  ```svelte
  <div class="relative ml-7 pl-3 mr-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1 {collapsed ? 'hidden' : 'block'}">
  ```
- **Rationale**: Since the top-level button is wrapped in `px-3`, its right boundary is `12px` from the sidebar's right border. Adding `mr-3` to the sub-items wrapper forces all `w-full` children to terminate at that exact same `12px` right boundary.

### Decision 2: Nested Level-2 Containers Flush with Level-1
- **Choice**: Keep nested leaf item containers at `mr-0` (or inheriting parent width) so they terminate at the exact same right boundary as Level-1 items without double-indenting on the right.
- **Rationale**: Keeps the right edge perfectly flush while indenting on the left with dotted connector lines.

## Risks / Trade-offs

- None identified. Pure CSS margin alignment with no layout or script regressions.
