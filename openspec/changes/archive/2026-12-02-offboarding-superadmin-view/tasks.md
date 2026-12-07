## 1. Role

- [x] 1.1 Add `superadmin` to `Role`, `ROLE_LABEL` and `ROLE_PERSON` (both "Super Admin") in `src/lib/data/exit-cases/roles.ts`. Verify that `npm run check` passes and that every `Record<Role, …>` elsewhere compiles.
- [x] 1.2 In `src/lib/data/exit-cases/role.svelte.ts`, default `role` to `'superadmin'` and bump `KEY` to `'exit-role-v2'`. Verify that a fresh load acts as Super Admin and the Dev simulator lists "Act as Super Admin".

## 2. Single-role desks

- [x] 2.1 Let `superadmin` through the gates on Team Exits, Exit Desk, Exit Desk / Create and Exit Settings. Verify that each page renders its normal content for Super Admin and still denies a role that isn't allowed (for example IT on Exit Desk).

## 3. Default lane

- [x] 3.1 Approval Desk: add a `lane` derived value (D2, D3: `?lane=`, then the busiest lane, then IAC), and replace every downstream use of `role`, including the GCPO-only Overdue tab and stat and the `ApprovalCaseView` prop. Verify with a search that the page no longer reads `role` directly.
- [x] 3.2 Approval Desk: no lane picker on the page (D4). Verify that Super Admin sees no lane tabs and acts as the default lane.
- [x] 3.3 Department Desk: do the same as 3.1 for `ROLE_VIEW`, `DEPT_CLEARANCE`, `deptCases`, `actionsForRole` and the `DeptCaseView` prop (lanes: IT, Accounts, RSM, Sales Admin). Verify with a search that the page no longer reads `role` directly.
- [x] 3.4 Department Desk: no lane picker, as in 3.2. Verify that the Accounts lane shows the Clearances and Payments tabs, and that the Sales Admin lane shows Clearances and Signatures.

## 4. Sidebar and check

- [x] 4.1 Confirm that `deskBadge` returns the total across all lanes for `superadmin`, and change it only if it doesn't. Verify by reading `queueRegistry.ts`.
- [x] 4.2 Run `npm run check` with 0 errors, then ask the user to test in the browser, using the scenarios in `specs/offboarding-superadmin-view/spec.md`.
