Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 Super Admin role, menu access and the simulator option (design 1). Verify with self-check asserts that Super Admin can open Training Needs Analysis and Manage pages, and that a trainer still can't.
- [x] 1.2 Access store with seed, and the scope predicate (design 2–3). Verify with self-check asserts that, for an admin scoped to Foods, the scoped `roster`, `hrQueue`, `demandReport` and `courseSummary` hold only Foods people, and that an unscoped admin sees all.
- [x] 1.3 `tna/audit.ts`, and cycle publish and close logs (design 4). Verify with self-check asserts:
  - audit rows include the guide employee's submit, approve and HR approve entries in order;
  - filters by role and text work;
  - CSV has a header plus one row per entry.

## 2. UI

- [x] 2.1 The scope context in the TNA page and its views, and the scope chip (design 3). Verify `npm run check` passes.
- [x] 2.2 AuditLog and Roles views for Super Admin (design 4–5). Verify `npm run check` passes.
- [x] 2.3 The Team page Department view and Team and Department exports (design 6). Verify `npm run check` passes.

## 3. Guide

- [x] 3.1 The act 8 Super Admin card and audit step, with the `superadmin` role mapping, in English and Bangla (design 7). Verify with self-check asserts that the new texts have both languages.

## 4. Checks

- [x] 4.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 4.2 Browser check by the user:
  - as Super Admin: assign a Foods scope, filter the audit log and export it;
  - as the scoped HR admin: only Foods data, with the chip showing;
  - as a head: the Department view and its export;
  - the guide's act 8.
