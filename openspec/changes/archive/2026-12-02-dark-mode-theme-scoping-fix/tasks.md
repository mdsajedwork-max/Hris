## 1. Tailwind Dark Variant Configuration

- [x] 1.1 Add `@custom-variant dark (&:where(.dark, .dark *));` to `src/routes/layout.css` and verify Tailwind v4 recompiles cleanly
- [x] 1.2 Verify that in Light Mode (`document.documentElement` without `.dark`), elements with `dark:` utility classes do not activate when the OS prefers dark mode

## 2. Active KPI Stat Card Polish

- [x] 2.1 Refine the active/filtered card state classes in `src/lib/components/offboarding/OffboardingStats.svelte` to use clean, high-contrast tints (`bg-amber-50 dark:bg-amber-950/40`, `bg-purple-50 dark:bg-purple-950/40`, `bg-emerald-50 dark:bg-emerald-950/40`)
- [x] 2.2 Verify clicking KPI filter cards in Light Mode applies clean, bright accent backgrounds without brownish or murky discoloration

## 3. Component Verification in Light and Dark Modes

- [x] 3.1 Verify `Sidebar.svelte` search input displays clean light-gray background and crisp placeholder in Light Mode and switches to dark slate in Dark Mode
- [x] 3.2 Verify `SeparationDirectory.svelte` clearance progress bar track displays light slate (`bg-slate-200`) in Light Mode and dark slate (`bg-slate-700`) in Dark Mode
- [x] 3.3 Verify modals (`SettlementSlipModal.svelte`, `ExitInterviewModal.svelte`) and stage action controllers render with clean surfaces in both Light and Dark themes
