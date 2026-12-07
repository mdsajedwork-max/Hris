## Why

"Start Exit Process" currently shows a "coming soon" notice. Employees need a way to submit a resignation. A single long form of 35+ fields would feel heavy, and many listed fields (approvals, legal review, salary confirmation, dues) are not employee inputs at all. A guided, focused flow with a live payout estimate keeps it clear and corporate. The form controls (fields, toggles, selects, list inputs, stepper) will also be reused elsewhere in the project, so they must be built as shared components.

## What Changes

- New page `/offboarding-management/self-exit-process/apply`; "Start Exit Process" (hero and any repeat CTA) navigates there.
- Five-step guided flow with a live summary panel: **You** (prefilled confirm) -> **Exit** (notice, last day, reason, comments) -> **Handover** (category-specific block) -> **Payout** (estimate and reimbursement claims) -> **Review and consent** (typed name and checkbox, then submit).
- Category (factory, office, management) is derived from the employee profile, not asked.
- Approver and finance-owned fields (supervisor, department head and senior manager approval, legal review, salary confirmation, gratuity, tax, dues) are shown read-only as plain-text status with a small status mark, never as inputs and not as pills.
- Interactive payout: stacked earnings/deductions bar, live recalculation from last working day, add/remove reimbursement claims, clearance dues list, estimated payment date.
- Draft autosave and a submission confirmation screen with reference number and next steps.
- Reusable form primitives added to `src/lib/components/ui`: `Textarea`, `Checkbox`, `Toggle`, `RadioGroup`, `FormField`, `ListInput`, `Stepper`, `ConsentField`, with `Input` and `Select` reused as they are.
- Data is mock/in-memory with a typed model; no backend.

## Capabilities

### New Capabilities
- `resignation-form`: The guided self-exit resignation flow, its steps, category-specific fields, read-only approver fields, payout estimate, draft, consent and submission.
- `form-primitives`: Shared, accessible, themeable form controls and the stepper, with a consistent API usable across the app.

### Modified Capabilities

## Impact

- New: `src/routes/offboarding-management/self-exit-process/apply/+page.svelte`
- New: `src/lib/components/ui/{Textarea,Checkbox,Toggle,RadioGroup,FormField,ListInput,Stepper,ConsentField}.svelte`, exports in `ui/index.ts`
- New: `src/lib/components/self-exit/*` (step panels, PayoutBar, NoticeTimeline, SummaryPanel)
- New: `src/lib/data/resignationForm.ts` (types, category rules, payout calculation, mock profile)
- Edit: `self-exit-process/+page.svelte` (CTAs navigate instead of showing the notice)
- No new dependencies expected.
