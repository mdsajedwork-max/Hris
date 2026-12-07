## Context

See `proposal.md` for motivation and background. The Net Settlement Payable card resides inside `SettlementTopSheet.svelte` (lines 117–143). It renders within a right-hand sidebar container constrained to `w-full lg:w-[420px] shrink-0`. In the existing code, an asymmetrical `border-l-4` creates visual defects on `rounded-xl`, and a two-column horizontal flex layout causes long strings like `"Islami Bank Bangladesh Limited"` to collide with the 28px monetary number.

## Goals / Non-Goals

**Goals:**
- Provide a clean, executive "Fintech Ledger" card layout that fits effortlessly in both narrow viewports and 420px desktop sidebars.
- Fix the border curve glitch by adopting a uniform 1px border with an internal vertical accent pill.
- Eliminate layout breakage from lengthy bank names by separating hero currency figures from bank routing metadata.
- Group banking and disbursement metadata into a cohesive, structured inset tile with clear visual hierarchy.
- Maintain seamless consistency across Light and Dark themes.

**Non-Goals:**
- Modifying settlement calculation formulas or data models in `record.settlement` or `record.bankAccountNo`.
- Editing other cards or tabs in `SettlementTopSheet.svelte` (e.g. Gratuity, Notice Pay, Deductions).
- Adding bank account editing or transactional payment execution workflows.

## Decisions

### 1. Structure: Vertical Stack with Header Accent vs. Two-Column Split
- **Chosen**: Vertical hierarchy with top header (Accent pill + Label + Route Badge), followed by a standalone hero payout block, followed by an enclosed banking ledger inset.
- **Why**: The 420px sidebar cannot reliably accommodate a large 7-digit currency string side-by-side with multi-word institutional bank titles. Stacking gives both adequate space while preventing line-wrapping ugliness.
- **Alternatives Considered**:
  - *Keep two-column with truncated text*: Truncating bank names hides critical audit information from HR/Payroll operators.
  - *Full corporate gradient banner*: Deemed too heavy/noisy compared to the minimalist clean design system of the rest of the app.

### 2. Accent Treatment: Internal Pill Accent vs. Outer Border Accent
- **Chosen**: Internal vertical pill (`w-1.5 h-6 rounded-full bg-status-present`) alongside the uppercase category label, paired with a uniform `border border-border-default/90` on the container.
- **Why**: Asymmetrical borders (`border-l-4`) on containers with `rounded-xl` cause browser rasterization distortions around corner radii. An inner pill delivers the exact same status color punch without geometrical clipping.

### 3. Banking Inset Container Token Architecture
- **Chosen**: `bg-inset dark:bg-surface-alt/80 rounded-lg p-3 border border-border-subtle/80`.
- **Why**: Creates a tactile visual "recess" (inset) that feels like a physical financial receipt or voucher slip, clearly communicating that the metadata belongs to the payout transaction above.

## Risks / Trade-offs

- **[Vertical Height]** A stacked layout with an inset container adds ~25px to the card's vertical height.
  → *Mitigation*: The right-hand sidebar has ample vertical space (`h-fit` with smooth scrolling container). The improved readability and zero-truncation guarantee far outweighs a minimal vertical increase.
