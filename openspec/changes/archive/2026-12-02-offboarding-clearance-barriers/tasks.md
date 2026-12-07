## 1. Clearance Matrix Gating & Interactive Barrier Implementation

- [x] 1.1 Update `ClearanceMatrix.svelte` props to accept the full active `record` and support callbacks for dues resolution and exit interview modal requests
- [x] 1.2 Implement the AEFPS liability resolution inline picker (deduct from settlement vs. cash receipt) on cards with outstanding balances and verify authorization behavior
- [x] 1.3 Implement the HR Exit Interview prerequisite gating on the HR card, displaying "Complete Exit Interview First" when unsubmitted and unlocking upon submission
- [x] 1.4 Implement the Finance & Accounts upstream dependency lock, displaying the pending units indicator and unlocking only when all 7 prior departments are cleared
- [x] 1.5 Add interactive verification checklists to physical asset departments (Admin: ID badge & access card surrender; IT: laptop inspection & email/ERP deactivation) before authorization is enabled
- [x] 1.6 Verify code health and Svelte/TypeScript integrity with `npm run check`

## 2. Browser Flow Verification

- [x] 2.1 Test in browser: verify AEFPS cannot be authorized without resolving dues, and confirming deduction updates card to Cleared
- [x] 2.2 Test in browser: verify HR card launches the exit interview modal when incomplete, and unlocks authorization upon submission
- [x] 2.3 Test in browser: verify Finance & Accounts remains locked while upstream units are pending, and unlocks once all 7 operational departments are cleared
