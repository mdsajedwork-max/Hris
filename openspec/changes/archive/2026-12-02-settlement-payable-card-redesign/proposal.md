## Why

The "Net Settlement Payable" card in the Settlement Top-Sheet (`SettlementTopSheet.svelte`) is the visual centerpiece of the offboarding settlement workflow, but currently exhibits severe visual defects and structural awkwardness:
1. An asymmetrical `border-l-4 border-l-status-present` applied to a `rounded-xl` container creates an awkward, distorted "hook" in the top-left and bottom-left curved corners.
2. Long bank names (e.g., `Via Islami Bank Bangladesh Limited`) horizontally collide with the large monetary hero amount (`৳ 3,57,950`) within the constrained 420px sidebar column, creating cramped text clipping and poor readability.
3. Banking and audit metadata (Bank name, Account number, Branch, and Unit) are fragmented across disparate corners of the card rather than presented as a cohesive, professional fintech transaction ledger.

Refining this card into an executive fintech ledger layout eliminates corner distortions, prevents text collision, and establishes a premium visual hierarchy appropriate for final payout figures.

## What Changes

- **Eliminate Corner Distortion**: Remove the outer asymmetrical `border-l-4` border on the `rounded-xl` card. Replace it with a uniform subtle border (`border-border-default`) and introduce an inner vertical accent pill (`w-1.5 h-6 rounded-full bg-status-present`) beside the category header for crisp, elegant alignment.
- **Unconstrained Hero Payout Row**: Convert the payout amount (`৳ 3,57,950`) into a full-width hero presentation with a large monospace font (`font-mono text-2xl lg:text-[30px] font-black text-status-present-text`), ensuring high-value numbers have complete horizontal breathing room.
- **Header Badge Alignment**: Reposition the route pill (`Cheque Route` / `BEFTN`) to the top header row opposite the label, giving both elements clear semantic grouping without colliding with bank details or the amount.
- **Unified Banking Ledger Inset**: Replace the fragmented footer with an enclosed inset container (`bg-inset dark:bg-surface-alt/80 rounded-lg p-3 border border-border-subtle/80`) that groups:
  - Bank Name & Payment Route with a bank landmark icon.
  - Formatted Account Number with a copy/audit-ready monospace treatment and branch name.
  - Corporate Unit code badge (`AFBL`) cleanly anchored at the trailing edge.
- **Full Theme Fidelity**: Support light and dark themes using semantic design tokens (`bg-surface`, `bg-inset`, `border-border-default`, `text-status-present-text`, `bg-status-present-bg`), preventing harsh dark mode clipping.

## Capabilities

### New Capabilities
- `settlement-card-presentation`: Defines the visual hierarchy, responsive layout, and metadata grouping rules for the Net Settlement Payable hero card in offboarding top-sheets.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected Components**: `src/lib/components/offboarding/SettlementTopSheet.svelte` (the Net Settlement Payable card block).
- **APIs / Dependencies**: No external API changes; reuses existing Lucide icons (`Landmark`, `FileCheck`, `CreditCard` or `Building2`) and standard Tailwind CSS design system utility tokens.
- **Design Tokens**: Standardized use of `status-present` tokens and `bg-inset` for contrast coherence.
