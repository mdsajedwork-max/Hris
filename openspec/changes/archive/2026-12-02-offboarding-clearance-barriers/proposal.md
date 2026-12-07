## Why

In the current clearance matrix on `/offboarding`, department clearance actions operate as instant, unguarded click toggles. Clicking "Authorize Clearance" unconditionally marks a unit as cleared, bypassing core business rules from Akij Venture Group SOP (`SOP/AVG/HR/24/005/v1`):
1. **Financial Dues (Clause 7.5)**: AEFPS or Store liabilities (such as `৳ 3,200 Due`) are cleared without recording a resolution (deduct from settlement vs. cash receipt).
2. **Mandatory Exit Interview (Clause 3.3)**: HR clearance can be authorized even when the employee's exit interview is pending submission.
3. **Sequential Dependency (Clause 7.9 & 7.10)**: Finance & Accounts clearance can be authorized before upstream departmental dues and asset recoveries are settled.
4. **Physical Asset Surrender (Clause 7.2, 7.3, 7.7)**: Admin and IT clearances can be authorized without verifying badge surrender or device inspections.

Introducing realistic inline contextual barriers and prerequisites prevents accidental or invalid sign-offs, ensuring that each clearance card enforces authentic compliance before transitioning to green.

## What Changes

- **AEFPS / Dues Resolution Barrier**: When a department has monetary dues or damage balance, replace the blind authorize link with an inline resolution picker:
  - Option to mark: *Deduct from Final Settlement Top-Sheet* or *Cash / Money Receipt (MR) Received*.
  - Explicit *Confirm Resolution & Authorize* action.
- **HR Mandatory Exit Interview Gating**:
  - Gated action button: displays `Complete Exit Interview First` with an alert indicator when `exitInterviewSubmitted` is false.
  - Direct integration: clicking opens the Exit Interview Modal; submitting the modal unlocks the `Authorize HR Clearance ✓` button.
- **Finance & Accounts Dependency Lock**:
  - Automatically evaluates whether all other 7 operational departments (Supervisor, Admin, Store, Canteen, AEFPS, IT, HR) are cleared.
  - Displays locked state (`Locked: Upstream Units Pending 🔒`) with clear dependency context when any operational unit remains pending.
  - Automatically unlocks `Authorize Finance Clearance →` once all prerequisite units are cleared.
- **Department Asset / Verification Checklists**:
  - Admin card: inline checklist for ID badge & biometric card surrender and SIM/vehicle handover.
  - IT card: inline checklist for physical laptop/PC inspection and email/ERP account deactivation.
  - Department Head / Store: handover-takeover acknowledgment checkbox.
  - Authorize button remains disabled until required checklist items are confirmed.

## Capabilities

### New Capabilities
- `clearance-barriers`: Inline interactive validation barriers, prerequisite gating, dues resolution selectors, and departmental checklist requirements for the 8-unit offboarding clearance matrix.

### Modified Capabilities
<!-- None: No existing specs in openspec/specs/ -->

## Impact

- **Affected Components**:
  - `src/lib/components/offboarding/ClearanceMatrix.svelte` (card state, inline checklist rendering, dependency locks, dues resolution controls)
  - `src/routes/offboarding/+page.svelte` (handling department dues resolution, triggering exit interview modal from HR card, updating record state)
  - `src/lib/data/offboardingMockData.ts` (adding optional checklist items and resolution metadata if needed)
- **APIs/Dependencies**: Pure client-side Svelte 5 state; no external dependencies or backend requirements.
