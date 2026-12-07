## Context

Existing `ui/` has Button, Badge, Input, Select, Card, StatCard, Table, Modal. There is no Textarea, Checkbox, Toggle, RadioGroup, ListInput, Stepper or consent control. The HR module models cases in `offboardingTypes.ts` (route, `managementGrade`, SLA dates) and owns the SOP lifecycle; this change is the employee-facing front door. Other apply-style pages already exist (`leave/apply`, `tada/apply`). Data is mock only. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** reusable primitives in `ui/`; a focused five-step flow; a clear, interactive payout estimate; corporate, calm visuals.

**Non-Goals:** backend or persistence beyond a local draft, real payroll calculation, approver-side screens, wiring submission into the HR case lifecycle (a later change), a drawn signature.

## Decisions

- **Primitives in `ui/`, flow in `components/self-exit/`:** generic controls (Textarea, Checkbox, Toggle, RadioGroup, FormField, ListInput, Stepper, ConsentField) live in `ui/` and are exported from `index.ts`; everything resignation-specific lives in `self-exit/`. Inlining controls in the page was rejected because they are needed elsewhere.
- **FormField wrapper and the same prop shape as Input/Select** (`label`, `error`, `helperText`, `required`, bindable `value`) so consumers can swap controls without rewiring.
- **State in a rune-based store** (`resignationForm.svelte.ts`) holding values, step, derived category, derived payout and a draft synced to `localStorage` (guarded with try/catch). Steps are presentational components reading the store.
- **Category derived from a mock profile** (route plus management-grade flag) instead of asked.
- **Payout is a pure function** `computePayout(profile, lastDay, claims)` in `data/resignationForm.ts`, so it is testable and replaceable by an API later. Payment date reuses the SOP offset (last day plus 11 working days) via `offboardingDates`.
- **Visual language:** hero-style white cards, blue primary, amber only for cautions. Stepper is circles on a line; payout is one stacked horizontal bar with amounts beside it; read-only items are text plus a leading mark (hollow circle pending, half circle estimate, check confirmed), not coloured pills; emphasis via a thin left rule. Motion is limited to step transitions and number tweening, disabled under reduced motion.
- **Consent:** the typed full name must equal the profile name (case-insensitive) plus a checkbox, time-stamped on submit.
- **Routing:** page at `self-exit-process/apply`; CTAs use `goto`. Sidebar active state already matches by path prefix.

## Risks / Trade-offs

- [Mock payout may mislead] -> Always labelled "Estimate, confirmed by Finance"; formulas isolated in one function.
- [Large scope] -> Primitives first, then steps; each verified with `npm run check`.
- [Draft in localStorage can be stale] -> Version the draft key and ignore mismatches.
- [Primitives diverge from Input/Select] -> Share a FormField wrapper and spacing tokens.
