## Context

`Timeline.svelte` renders `x.current.events` as an `<ol>` with a dotted left border and small dots; text is `text-sm` with a muted who/time line. The rest of the module (journey grid, clearance grid, step detail) uses `gap-px bg-border-default` merged grids inside a `rounded-xl border`, large faint numerals, `StatusMark`, thin left rules, and Hugeicons in the amber panels. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** make Activity visually consistent with the module; improve scanning with grouping and compactness.

**Non-Goals:** changing event data, store methods, filtering, or adding new event types.

## Decisions

- **Merged block:** wrapper `overflow-hidden rounded-xl border border-border-default`, rows as `bg-surface` separated by `border-t` hairlines (or `gap-px` over a border-coloured background, matching the grids). Day labels are slim header rows with `bg-inset` and `text-[11px] uppercase tracking-wide text-text-muted`, not chips.
- **Row grid:** `grid grid-cols-[84px_24px_1fr] items-start gap-4 px-5 py-4`. Column 1 is the time in the large faint style (`text-xl font-extrabold text-text-muted/40`, using `HH:mm` for today and a short date otherwise). Column 2 is a Hugeicons glyph by kind (step -> check circle, comment -> message, fix -> alert, reply -> arrow-left-right style icon) in muted or amber text. Column 3 is the title and a `text-[11px] text-text-muted` actor line.
- **Emphasis:** a 2px left rule via `border-l-2` on the row: `border-primary` when unread, `border-status-late` for fix rows, `border-transparent` otherwise; unread titles `font-semibold text-text-primary`, read titles `text-text-secondary`.
- **Grouping:** derive groups with a `$derived` pass over the events using local-date keys; label via a small helper ("Today", "Yesterday", `formatDate`).
- **Compact:** `let expanded = $state(false)`; slice to five across groups (flattened) and show a text button with a count, styled like the other inline text actions.
- **Entry motion:** each row uses `in:slide={{ duration: 250 }}` plus fade, keyed by event id; guarded by a `matchMedia` reduced-motion check that sets duration 0.
- **Icons:** `@hugeicons/svelte` with `CheckmarkCircle02Icon`, `Message01Icon`, `Alert02Icon` (already used by the attention panel) and one reply icon from the same pack if available, otherwise reuse the message icon.

## Risks / Trade-offs

- [Flattened slice can cut a day group in half] -> Group labels render only for groups with visible rows.
- [Time column wastes width on narrow screens] -> Below `sm` the grid collapses to two columns with the time shown on the actor line.
- [Large faint numerals compete with titles] -> Kept at low opacity and a single line, as in the journey cards.
