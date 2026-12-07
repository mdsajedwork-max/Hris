## 1. Form primitives (ui)

- [x] 1.1 Add `FormField.svelte`, `Textarea.svelte` and `Checkbox.svelte` with label/helper/error/required/disabled and bindable value; export from `ui/index.ts`; verify `npm run check` passes
- [x] 1.2 Add `Toggle.svelte` (role switch, Space key) and `RadioGroup.svelte` (arrow-key navigation); verify `npm run check` passes and the markup carries the correct roles and key handlers
- [x] 1.3 Add `ListInput.svelte` (add/edit/remove rows, optional second column) and `ConsentField.svelte` (typed name plus checkbox); verify with a type-checked usage that the bound list updates
- [x] 1.4 Add `Stepper.svelte` (numbered circles, filling connector, `aria-current`, click on completed steps); verify `npm run check` passes

## 2. Data and state

- [x] 2.1 Create `data/resignationForm.ts` with types, mock profile, category rules, reason options and `computePayout`; verify types compile
- [x] 2.2 Create `resignationForm.svelte.ts` store (values, step, per-step validation, derived category/payout, guarded draft autosave and restore); verify `npm run check` passes

## 3. Flow UI

- [x] 3.1 Create the apply route page with Stepper, step container and `SummaryPanel` (last day, notice, net estimate); verify the route compiles
- [x] 3.2 Build step panels: You (read-only prefill) and Exit (notice, `NoticeTimeline`, reason, comments)
- [x] 3.3 Build the Handover step with the three category blocks using ListInput and the read-only approver line
- [x] 3.4 Build the Payout step: `PayoutBar`, claims list, dues list, tax confirmation, payment date; verify adding a claim updates the net in the store
- [x] 3.5 Build the Review step (summaries with edit links, ConsentField, gated Submit) and the confirmation screen with reference number

## 4. Wiring and polish

- [x] 4.1 Make the hero and repeat CTAs on `self-exit-process` navigate to `/apply` instead of showing the notice
- [x] 4.2 Ensure no pill-style chips are used for status, tokens only, and reduced motion is respected; verify `npm run check` shows 0 errors
- [ ] 4.3 Ask the user to review visually (light/dark, mobile); the assistant does not browser-test
