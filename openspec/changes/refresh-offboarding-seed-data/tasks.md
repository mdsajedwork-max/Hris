## 1. Refresh sample data

- [x] 1.1 In `seed.ts`, replace names, designations, managers (keep `SUPERVISOR_NAME` where a case belongs to Team Exits), dues and day offsets for all `SPECS` and the death case, keeping each spec's `to`/`open`/`after` state unchanged; verify with `npm run check`
- [x] 1.2 In `registry.svelte.ts`, bump `SEED_VERSION` from 3 to 4; verify the constant reads 4 and `npm run check` passes
- [ ] 1.3 Ask the user to refresh the app and confirm each desk (Team Exits, Exit Desk, Department Desk, Approval Desk) shows the new data in every stage (no self-testing in the browser)
