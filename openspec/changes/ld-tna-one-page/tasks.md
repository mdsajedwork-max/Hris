Order: every task leaves `npm run check` and the self-check green.

## 1. Navigation model

- [x] 1.1 Add `tna/workspace.ts` (design 1): `VIEWS`, `stageOf`, `stageOpen`, `landing`, `defaultCycle`, `legacyNeeds`, `legacyCycles`. Verify with self-check asserts:
  - each view maps to its stage;
  - Collect opens at Published, and Plan and Deliver at Closed;
  - landing is Setup, HR review or Calendar by status;
  - the default cycle is Published, else the latest Closed, else the latest Draft;
  - legacy `needs?tab=lister` gives `view=lister`, `tab=demand&cycle=c` keeps the cycle, and unknown tabs go to Levels;
  - legacy `tna-cycles?cycle=c&view=report` gives `view=demand&show=report`, and no view gives the landing.

## 2. Page

- [x] 2.1 Add `components/learning-development/tna/TnaNav.svelte` (section switch, cycle dropdown with All cycles, New cycle, stage stepper with locked stages, view pills) and `LockedStage.svelte` (design 2). Verify `npm run check` passes.
- [x] 2.2 Add `TnaAttention.svelte`, with panel content by section and stage (design 3). Verify `npm run check` passes.
- [x] 2.3 Add `routes/learning-development/tna/+page.svelte`: PageHero with section stats, the attention panel, TnaNav, and each view's existing component; the All cycles list; the empty state; the default landing (design 1, 2, 7). Make DemandTab take the cycle as a prop, and add Folders | Report for closed cycles (design 4). Verify `npm run check` passes.

## 3. Menu, access and links

- [x] 3.1 `menu.ts`: one Training Needs Analysis item, with `tna` in ADMIN_ONLY. Make `needs` and `tna-cycles` redirect-only (`+page.ts`), delete their page files, and move every in-app link to `/learning-development/tna` (design 5–6). Verify with self-check asserts that a trainer can't open `tna`, an admin can, and the menu has no `needs` or `tna-cycles` item; then verify `npm run check` passes.

## 4. Checks

- [x] 4.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 4.2 Browser check by the user:
  - one menu item;
  - switch between Master data and Cycles;
  - pick cycles from the dropdown, including All cycles;
  - see locked stages explain themselves on a published cycle;
  - close the cycle and land on Plan › Calendar;
  - check Demand's Folders and Report;
  - old links (`/needs?tab=lister`, `/tna-cycles?cycle=…&view=plan`) land in the right place.
