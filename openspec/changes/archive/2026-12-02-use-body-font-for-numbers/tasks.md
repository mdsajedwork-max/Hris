## 1. Appraisal

- [x] 1.1 Remove `font-mono` in `CycleSummary.svelte` and `admin/CycleSettings.svelte` and add `tabular-nums` to the grade scale ranges; verify no `font-mono` remains under `src/lib/components/appraisal` and the ranges still align.

## 2. Offboarding

- [x] 2.1 `SettlementSlipModal.svelte` and `SettlementTopSheet.svelte`: remove `font-mono` and add `tabular-nums` to all amount cells; verify amounts (including net payable) align in both views.
- [x] 2.2 `ClearanceMatrix`, `ClearancePipeline`, `StageActionController`, `SeparationDirectory`, `SeparationIntakeModal` and `routes/offboarding/+page.svelte`: remove `font-mono` (add `tabular-nums` to dates/codes in table rows); verify chips and badges still fit.

## 3. Design System page

- [x] 3.1 In `routes/design-system/+page.svelte` remove `font-mono` from data cells (`row.code`, employee code); keep it on hex colour labels and the `<code>` file name; verify swatches still show monospace hex codes.

## 4. Verification

- [x] 4.1 Run `npm run check` and verify 0 errors, and `grep -rn "font-mono" src` shows only the hex labels and `<code>` on the Design System page.
- [x] 4.2 Visually check `/offboarding` (directory, dossier, slip modal), `/appraisal/me` and `/appraisal/admin` (Setup › Cycle details) for body-font numbers and no wrapping.
