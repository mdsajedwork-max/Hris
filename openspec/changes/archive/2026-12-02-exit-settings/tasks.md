## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI). Requires `role-desks-foundation` applied; `approval-desk` recommended first.

## 1. Settings store

- [x] 1.1 Add the `sysadmin` role (label, person, simulator, sidebar item with role gate on the page). Verify `npm run check` passes.
- [x] 1.2 Add `data/exit-settings/` store: deep-cloned `DEFAULTS`, saved overrides, `applyOverrides` mutating the config objects in place at load, `restore(group)`, `confirmed` set; load it in `DeskLayout`. Verify a changed notice value is read by `noticeRule` after load by reading the code and `npm run check` passes.
- [x] 1.3 Add `settingsValidation.ts` for every group (ranges, ascending thresholds, lanes valid with payment last, templates). Verify negative days and unknown placeholders are rejected and `npm run check` passes.

## 2. Screens

- [x] 2.1 Add the route `exit-settings/+page.svelte` with hero, tab row, role gate and the no-case-content rule. Verify `npm run check` passes.
- [x] 2.2 Add the amber "Pending confirmation" panel from the `pending` flags with Mark confirmed. Verify the employee form's pending note follows by reading the code and `npm run check` passes.
- [x] 2.3 Add the Notice rules and SLAs tabs (forms, validation, save, restore). Verify `npm run check` passes.
- [x] 2.4 Add the Escalation and Benefits and settlement tabs. Verify `npm run check` passes.
- [x] 2.5 Add the Delegation of Authority tab (reorder, roles, needs-all, alternates and absent toggles, optional amount threshold). Verify `npm run check` passes.
- [x] 2.6 Add the Templates tab (editor, allowed placeholders, preview, validation). Verify `npm run check` passes.

## 3. Behaviour changes

- [x] 3.1 Make `stepFor` and `signStep` honour alternates for absent roles and record `forRole`; show "signed as alternate" in `ApprovalChain`. Verify the alternate cannot sign when the owner is present and `npm run check` passes.
- [x] 3.2 Add `minNet` thresholds and `reconcileChain` (skip not-required lanes, rebuild unsigned steps for a reordered chain, never touch signed steps). Verify the default (no threshold) leaves chains unchanged and `npm run check` passes.
- [x] 3.3 Make `documents.ts` use the saved templates through `renderTemplate`. Verify downloads use the saved wording and `npm run check` passes.

## 4. Wrap-up

- [x] 4.1 Report what was built and ask the user to test: edit and save each tab, restore defaults, validation errors, pending list and confirm, alternate signing, threshold skip, reorder with an open file, template preview and download, role gate, light and dark themes.
