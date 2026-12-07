## Why

Akij Venture Group (AVG) requires a centralized "Off boarding and Final settlement" module at `/offboarding` that adheres strictly to the official enterprise Standard Operating Procedure (`SOP/AVG/HR/24/005/v1-595`). Currently, the navigation link `/offboarding` points to an empty route. Implementing this page provides a comprehensive operational hub to track employee separations, coordinate 8-department clearance checklists, process mandatory exit interviews, compute accurate settlement top-sheets with earnings and deductions, and monitor clearance pipelines through to final cheque disbursement.

## What Changes

- Create the complete route `src/routes/offboarding/+page.svelte` following the HRIS design system (18px padding, 8px/12px corner radii, responsive grid, light/dark mode parity).
- Add 4 primary operational modules:
  1. **Executive Clearance KPIs**: Real-time counter cards for Active Separations, Pending Clearances, Ready for Audit, and Total Disbursed (Month).
  2. **Multi-Department Clearance Workflow**: Interactive SOP pipeline stepper and departmental clearance status matrix covering Supervisor (Handover), Admin (Asset return), Store, Canteen (Dues), AEFPS (Fair Price Shop), IT (Damage assessment & Credential deactivation), HR (Exit Interview), and Finance & Accounts.
  3. **Settlement Top-Sheet Calculator**: Comprehensive calculation sheet displaying earnings (Unpaid pro-rata salary, Leave encashment, Gratuity for service > 5 years, WPPF) versus deductions (Canteen balance, IT damage valuation, Notice shortage, Loan/Advance adjustments) yielding exact Net Payable amount.
  4. **Separation Directory & Records Table**: Searchable, filterable registry based on real AVG employee separation data (`tableConvert.com_zv4fwa.md`), displaying Enroll, Employee Code, Name, Designation, Unit (`AFBL`/`ADL`), Job Station, Last Working Day, and Clearance Stage badges.
- Add interactive action modals:
  - **Mandatory Exit Interview Modal**: Structured questionnaire capturing reason for exit, departmental experience ratings, and handover confirmation.
  - **Official Settlement Slip Modal**: Formal AVG settlement top-sheet preview with itemized breakdown and bank account payment routing.
- Create modular components in `src/lib/components/offboarding/` and strong TypeScript datasets in `src/lib/data/offboardingMockData.ts`.

## Capabilities

### New Capabilities
- `offboarding-clearance-management`: Full-featured enterprise offboarding, multi-departmental clearance tracking, exit interview submission, settlement top-sheet calculations, and separation directory management.

### Modified Capabilities

*(None — no prior main specs exist in `openspec/specs/`)*

## Impact

- Target route: `src/routes/offboarding/+page.svelte`.
- New component directory: `src/lib/components/offboarding/`.
- New mock data: `src/lib/data/offboardingMockData.ts`.
- Dependencies: `@lucide/svelte` icons (`UserMinus`, `CheckCircle2`, `Clock`, `AlertTriangle`, `FileText`, `DollarSign`, `Building2`, `ShieldCheck`, `Download`, `Search`, `Eye`).
