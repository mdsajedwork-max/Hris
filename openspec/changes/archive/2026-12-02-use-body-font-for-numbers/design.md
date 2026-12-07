## Context

`font-mono` is applied as a Tailwind utility on 61 elements. Body font is Inter (`font-sans` on `<body>`). See proposal.md - Why.

## Goals / Non-Goals

**Goals:** numbers in the body font; alignment preserved where it matters.

**Non-Goals:** changing the font family, sizes or colours; touching monospace for hex codes and `<code>`.

## Decisions

### Decision 1: Remove the utility, don't override it
Delete `font-mono` from each class list rather than redefining `--font-mono`. This keeps the change explicit and reviewable, and leaves monospace available for genuine code on the Design System page.

### Decision 2: `tabular-nums` only where columns exist
Inter's proportional digits are fine for isolated numbers. Add `tabular-nums` to: settlement slip and top-sheet amount cells, net payable, grade scale ranges (appraisal card, admin settings), and the ClearanceMatrix/Pipeline date and code cells that sit in rows. Elsewhere plain body font.

### Decision 3: Keep code-like text monospace
Hex colour labels (`#2563EB` swatches) and the `<code>hris-design-system.md</code>` snippet on the Design System page keep `font-mono`. Data cells on that page (`row.code`, `R008`) switch to the body font.

## Risks / Trade-offs

- [Chips and badges change width slightly] → visual check of the offboarding pages and appraisal cards after the change.
- [Amount columns without `tabular-nums` misalign] → the audit list above names every amount cell; verify the slip and top-sheet visually.

## Implementation Notes

- `font-mono` was replaced with `tabular-nums` everywhere it styled numbers, dates or codes (simpler and harmless for isolated numbers, and needed for columns).
- The "Esc" key cap (`<kbd>`) is monospace by browser default, so it now has `font-sans`.
