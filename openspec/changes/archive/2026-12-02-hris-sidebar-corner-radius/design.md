# Design: Sidebar Menu Item Corner Radius Refinement

## Context

See `proposal.md` for motivation. Navigation buttons and links in `src/lib/components/layout/Sidebar.svelte` currently specify `rounded-xl` (12px / 0.75rem) in their class lists. On rows ranging from 34px to 42px in height, this creates an overly round pill aesthetic.

## Goals / Non-Goals

**Goals:**
- Replace `rounded-xl` with `rounded-lg` (8px / 0.5rem) on all menu link and button containers in `Sidebar.svelte`.
- Maintain exact height, padding, icon sizing, font weight, and colors for all items.

**Non-Goals:**
- Changing the brand logo mark container (`rounded-[10px]`) or bottom avatar container (`rounded-2xl`).
- Modifying menu search input styling or tree line indentation.
- Changing color tokens or layout structure.

## Decisions

### 1. Standardize on `rounded-lg` (8px) across all navigation tiers
- **Choice**: Apply `rounded-lg` uniformly to:
  - Top-level items: `Dashboard` link, `Self Service` accordion button.
  - Submenu items: `My Attendance`, `Meal Planner`, `Leave & Movement`, `Requests`, `TA/DA`, `Payslips`, `My Performance`.
  - Nested leaf items: `Apply for Leave`, `Apply for Movement`, `Apply for TA/DA`, `My TA/DA List`, `Salary Payslip`, `PF Payslip`.
- **Rationale**: Confirmed by user after exploring design comparisons. 8px matches enterprise design references (`media_1789625562452.png`), delivering crisp, modern rounded rectangles rather than rounded-pill shapes.
- **Alternatives Considered**:
  - `rounded-xl` (12px): Current state; visually too curved and bubbly for compact enterprise tables/menus.
  - `rounded-md` (6px): Slightly too sharp/boxy compared to the reference design.

## Risks / Trade-offs

- **[Risk]** Unintentional omission of one nested item leading to mismatched radius.
  - **Mitigation**: Perform an exhaustive audit and replacement of `rounded-xl` navigation rows in `Sidebar.svelte`, followed by `npm run check` and live browser inspection.
