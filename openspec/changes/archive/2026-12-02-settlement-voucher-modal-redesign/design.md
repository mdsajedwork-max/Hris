## Context

See `proposal.md` for background motivation. The Settlement Top-Sheet Voucher modal lives in `src/lib/components/offboarding/SettlementSlipModal.svelte`. It opens when clicking "View Slip" or "Print Voucher" from the settlement top-sheet or dossier.

## Goals / Non-Goals

**Goals:**
- Upgrade the modal canvas to an executive, corporate-grade printable voucher conforming to SOP/AVG/HR/24/005/v1.
- Eliminate metadata crowding and bank name wrapping by partitioning employee metadata into two balanced cards.
- Fix the header text collision in the recoveries ledger and apply monospace tabular formatting for financial auditability.
- Provide visual triage for active vs zero-value deductions.
- Standardize the Net Payable card to match the fintech executive aesthetic with emerald typography and an official verification badge.
- Enhance the 4-signatory approval block with generous signing clearances and professional role typography.
- Ensure seamless dual-theme (Light/Dark) viewing and clean A4 paper printing.

**Non-Goals:**
- Modifying underlying separation financial calculations or backend data schemas.
- Adding digital cryptographic signing infrastructure.

## Decisions

### 1. Canvas Width: `max-w-3xl` (768px) vs `max-w-2xl` (672px)
- **Chosen**: `max-w-3xl` (768px) with `p-6` internal padding.
- **Why**: 672px forced two 310px columns, which caused horizontal headers to collide and multi-word bank titles to wrap onto orphaned lines. 768px provides the ideal A4 printable aspect ratio and ample breathing room for two-column ledgers.

### 2. Metadata Organization: 2 Logical Cards vs 4-Column Grid
- **Chosen**: Two clean cards:
  - *Left Card (Employee & Service Tenure)*: Name, Employee Code, Enrollment ID, Designation, Department, Unit, Joining Date, and Last Working Day.
  - *Right Card (Disbursement & Banking Channel)*: Issuing Bank institution, Monospace Account Number, Branch name, and Disbursement Route tag.
- **Why**: Isolating banking into its own card gives long bank names full horizontal width and prevents word wrapping like "Islami Bank Bangladesh" / "Limited".

### 3. Visual Triage on Deductions Table
- **Chosen**: Active non-zero deductions styled with clear text and bold amounts; zero-value lines (`৳ 0`) styled with `text-text-muted opacity-50`.
- **Why**: Allows payroll managers and internal auditors to instantly scan which deductions actually impact the employee's payout rather than parsing a wall of identical numbers.

### 4. Executive Net Payable Card Styling
- **Chosen**: Inset container (`bg-status-present-bg/25 border border-status-present/30`) with bold emerald monospace hero amount (`৳ 3,57,950`), vertical accent pill, and `CheckCircle2` verification seal (`Passed for Final Disbursement`).
- **Why**: Ties directly into the fintech executive visual system established in the top-sheet summary card.

## Risks / Trade-offs

- **[Print Styling Compatibility]** Tailwind dark mode background classes could render dark prints if not overridden.
  → *Mitigation*: Ensure the `#printable-slip` container enforces clean white background and dark text on print media (`print:bg-white print:text-black print:p-0`).
