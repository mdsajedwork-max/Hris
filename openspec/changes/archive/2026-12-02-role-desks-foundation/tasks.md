## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI).

## 1. Roles and queue

- [x] 1.1 Extend `Role`, `ROLE_LABEL` and mock person names for it, accounts, iac, headIac, cfo, gcpo; update the simulator's Act as list. Verify `npm run check` passes.
- [x] 1.2 Add `queueRegistry.ts` and move the supervisor and HR queues into it; make `actionsForRole` use it, defaulting to an empty list. Verify the sidebar badges still compile and `npm run check` passes.

## 2. Lanes

- [x] 2.1 Add `APPROVAL_LANES` config and `ApprovalStep.signatures`, `heldBy`, `rejected` types. Verify every chain step id has a lane and `npm run check` passes.
- [x] 2.2 Add `lifecycle/lanes.ts` (`signStep`, `returnStep`, `rejectFile`, lane refusal, dual signature, restart on republish) and make `approveNext` use it. Verify wrong-lane refusal and missing-comment blocking by reading the code and `npm run check` passes.

## 3. Shell

- [x] 3.1 Build `DeskShell.svelte` (hero, amber panel, tabs and month slider row with header actions, grid or case view by `?case=`, access refusal). Verify `npm run check` passes.
- [x] 3.2 Move Team Exits onto `DeskShell` with no visible change. Verify `npm run check` passes.
- [x] 3.3 Move Exit Desk onto `DeskShell` with no visible change (workspace, create button, month slider). Verify `npm run check` passes.

## 4. Navigation

- [x] 4.1 Add Department Desk and Approval Desk items with role badges to `Sidebar.svelte`, and placeholder gated routes explaining the role. Verify `npm run check` passes.
- [x] 4.2 Report what was built and ask the user to test: both existing desks unchanged, new roles in the simulator, sidebar items and badges, light and dark themes.
