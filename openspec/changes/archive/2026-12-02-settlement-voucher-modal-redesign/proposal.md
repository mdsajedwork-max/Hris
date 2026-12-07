## Why

The Settlement Top-Sheet Voucher modal (`SettlementSlipModal.svelte`) serves as the official printable document of record for final employee separation and disbursement authorization under SOP/AVG/HR/24/005/v1. However, the current modal exhibits several visual and structural deficiencies:
1. The constrained modal width (`max-w-2xl` / ~672px) forces a 4-column employee metadata grid that squeezes long institutional bank names (e.g. "Islami Bank Bangladesh Limited" wrapping "Limited" onto an orphaned second line).
2. The "Last Working Day" field is rendered in an alarmist bright red font (`text-rose-600`), wrongly implying a penalty or disciplinary error.
3. The dual financial ledger tables suffer from header text collision (`B. PARTICULARS OF RECOVERIES AMOUNT (BDT)`), height imbalance between 4 earnings vs. 6 recovery rows, and lack of visual triage between active deductions and zero values (`৳ 0`).
4. The Net Payable summary card is styled in plain black/white text, lacking the visual prestige, status accenting, and typography standard of the rest of the application.
5. The 4-signatory SOP approval block has cramped signing areas (`h-10`) with overlapping dashed text lines, detracting from its official corporate compliance standing.

Redesigning the voucher into an executive, print-optimized disbursement document establishes clear visual hierarchy, eliminates text collisions, and ensures compliance-ready audit presentation.

## What Changes

- **Canvas & Container Expansion**: Expand modal width from `max-w-2xl` to `max-w-3xl` (768px) with clean card elevation and enhanced A4 print margins.
- **Executive Corporate Header**: Incorporate official corporate branding, institutional building insignia, and a formal document control header (`SOP/AVG/HR/24/005/V1 • FINAL SETTLEMENT VOUCHER`) with crisp typography.
- **Re-architected Employee & Banking Metadata**: Split metadata into two clean, balanced cards:
  - *Employee & Service Tenure*: Name, Code, Enrollment ID, Designation, Department, Unit, Joining Date, and Last Working Day (styled in neutral slate, eliminating improper alarmist red styling).
  - *Disbursement & Banking Channel*: Full-width unclipped Bank Name, monospace Account Number, Branch, and Payment Route tag.
- **Symmetrical Dual Financial Ledger**:
  - Eliminate header text collision by clearly anchoring Particulars and Amount (BDT) headers.
  - Tabular monospace numbers (`font-mono`) across all figures for clear financial alignment.
  - Visual triage: Highlight active non-zero deductions in distinct status colors while muting zero deductions (`৳ 0` in `text-text-muted opacity-50`).
  - Harmonize table vertical heights and summary totals.
- **Executive Hero Net Payable Card**:
  - Render the hero figure (`৳ 3,57,950`) in bold monospace emerald typography (`font-mono text-2xl font-black text-status-present-text`).
  - Introduce an internal status accent bar and official audit verification seal (`Passed for Final Disbursement`).
- **Standardized 4-Signatory Approval Block**:
  - Expand signature signing zones (`h-12`) with elegant dashed signing lines, structured role titles, and department designations.
- **Full Theme & Print Compatibility**: Semantic design token integration (`bg-surface`, `bg-inset`, `border-border-default`, `text-status-present-text`) ensuring seamless dark mode viewing and clean white-canvas printing.

## Capabilities

### New Capabilities
- `settlement-voucher-presentation`: Defines the visual architecture, typography standards, responsive layout, and print presentation for the official Settlement Top-Sheet Voucher modal.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected Components**: `src/lib/components/offboarding/SettlementSlipModal.svelte`.
- **Dependencies & Icons**: Reuses `@lucide/svelte` icons (`Building2`, `Printer`, `X`, `FileCheck`, `Landmark`, `CheckCircle2`).
- **Print Styles**: Enhanced CSS print styles ensuring clean page output without modal backdrops.
