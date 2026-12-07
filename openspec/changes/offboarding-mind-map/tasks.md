## 1. Shared renderer and builder (L&D moves onto it, unchanged)

- [x] 1.1 Add `src/lib/mindmap/` with the shape helpers (`mapKit`) and `buildMap` (targets as `[address?, demo?, role?]`, inherited roles, `parent / label` keys, hand-overs, `parent`, `trail`); `npm run check` clean
- [x] 1.2 Move the map page body into `MindMap.svelte` (props: map, title, back, actAs, demoHref, roleLabel) without changing markup, constants or behavior; `npm run check` clean
- [x] 1.3 Rebuild `learning-development/mindmap.ts` on `mapKit`/`buildMap` keeping its exports and its tree, targets and hand-overs word for word; `npm run check` clean and the console shows no "link not found" warning
- [ ] 1.4 Make the L&D map page a thin wrapper over `MindMap.svelte`; `npm run check` clean, and ask the user to open `/learning-development-map` and two demo states to confirm nothing changed

## 2. Offboarding wiring

- [x] 2.1 Add `sampleId(name)` to `exit-cases/seed.ts` (position in the spec list, death case to `seed-death`); `npm run check` clean
- [x] 2.2 Add `registry.refreshSamples()` (samples rebuilt for today plus the employee's own case, simulated clock cleared); `npm run check` clean
- [x] 2.3 Read `?tab=` in Team Exits, Department Desk, Approval Desk and Exit Settings, ignoring unknown values; `npm run check` clean
- [x] 2.4 Add `routes/offboarding-management/+layout.svelte` that applies `?demo=` once the registry is ready (role switch, then refresh), and let the root layout leave `/offboarding-map` without the app frame; `npm run check` clean

## 3. Offboarding map

- [x] 3.1 Add `data/offboarding-map/` with the tree (six panels, pages per role, flow steps and decisions from FRD 4.1, 4.2 and `lanes.ts`) and the targets with per-page roles; `npm run check` clean
- [x] 3.2 Add the hand-overs (resignation to supervisor, forward to HR, Sales Admin signatures, acceptance to every clearance, dues to Top Sheet, Top Sheet to IAC and on to payment, payment to close, close to certificate) and confirm no "link not found" warning at build; `npm run check` clean
- [x] 3.3 Add the demo states by sample name (supervisor: forward, Sales route, handover, clearance open and rejected, death; departments: IT, Accounts clearance and payment, recoverable, RSM, Sales Admin signatures; HR: accept, hold, reject, correction, interview, withdrawal request, HR-created, Top Sheet, closed with certificate; approvers: each lane, returned, rejected, GCPO overdue) with `applyDemo` and `demoHref`; `npm run check` clean
- [x] 3.4 Add `routes/offboarding-map/+page.svelte` over `MindMap.svelte` with a back link to the offboarding landing page; `npm run check` clean

## 4. Check with the user

- [ ] 4.1 `npm run check` clean; ask the user to open `/offboarding-map`, try Expand all, Hand-overs and Show, and open several states as different roles (including an approval lane and the death case), then open one twice after changing it to confirm it resets
- [ ] 4.2 Note any approval state that opens the wrong lane and fix its role from the chain

## 5. Pass 2 (later)

- [ ] 5.1 Employee-side states: tracker at each stage, returned for fix, correction flagged, withdraw, certificate request (needs the employee's own case seeded)
