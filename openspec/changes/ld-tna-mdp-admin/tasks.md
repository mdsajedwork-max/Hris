Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 In `tna/types.ts`, add `Cycle.status` `'closed'` with `closedAt?`, `LineSource` `'HR'`, and `Mdp.addedByHr?`. Make supervisor actions require a Published cycle, and add closed cycles to `hrQueue` and `hrActsAsSupervisor` (design 1, 5). Verify with self-check asserts:
  - after close, a Pending Supervisor MDP is in the HR queue and HR can decide it;
  - its supervisor can no longer act.
- [x] 1.2 Add `tna/admin.ts` with roster rows and filters (design 2). Verify with self-check asserts:
  - the roster has one row per eligible employee, with Not started for those without an MDP;
  - each filter (business, status, category, course, supervisor, search) narrows correctly, and they combine.
- [x] 1.3 Add Export-1 and Export-2 builders (design 3). Verify with self-check asserts:
  - Export-2 has one row per line, including Rejected, numbered from 1, with Approved By and Approved On from the log;
  - Export-1 Functional columns widen to the maximum;
  - Rejected lines stay out of Export-1;
  - rows without an MDP are in Export-1 only;
  - commas are quoted.
- [x] 1.4 Add the dashboard counts and the demand report (design 4). Verify with self-check asserts:
  - tracker totals match roster counts;
  - the SLA list holds reminder and escalated MDPs only;
  - heatmap headcounts equal demand lines per training;
  - the demand report counts HR Approved lines only, and its export headcounts add up to them.

## 2. Store actions

- [x] 2.1 Add `closeCycle`, `overrideStatus`, `reassignSupervisor`, `startOnBehalf`, `submitOnBehalf` and `demandFor` to `cycles.svelte.ts`, and refuse `returnMdp` and `unlock` on a closed cycle (design 5). Verify with self-check asserts in the SSR stub:
  - close is refused before the close date and works on it;
  - another cycle can be published after close;
  - override and reassign need a reason and are logged, and reassign restarts the waiting time;
  - on behalf gives HR lines in Pending Supervisor, with contact optional;
  - return and unlock are refused after close.

## 3. Cycle tabs and close

- [x] 3.1 Extend the TNA Cycles cycle view to Setup | HR review | MDPs | Dashboard (and Demand report when Closed), and show Closed in the list. Add Close cycle to Setup, set apart, with the inline confirm and counts, offered on or after the close date. Verify `npm run check` passes.

## 4. MDPs tab and exports

- [x] 4.1 Add `components/learning-development/admin/MdpsTab.svelte`:
  - filters, search, count and 25-row pages;
  - View (read-only review or HR review), Print;
  - Override status and Reassign supervisor (inline reason, set apart).

  Verify `npm run check` passes.
- [x] 4.2 Add Export-1 and Export-2 downloads (BOM, file names per design 3). Verify `npm run check` passes.
- [x] 4.3 Add Add MDP on behalf: `MdpView` in on-behalf mode for HR, with no contact or supervisor editing, submitting through `submitOnBehalf`. Verify `npm run check` passes.

## 5. Dashboard and demand report

- [x] 5.1 Add `DashboardTab.svelte`: tracker, SLA list, heatmap, Additional requests and exceptions, with counts linking to the MDPs tab's filters. Verify `npm run check` passes.
- [x] 5.2 Add `DemandReport.svelte` for closed cycles: courses with level, cluster and location breakdowns, the undecided count, and the CSV export. Verify `npm run check` passes.

## 6. Demand tab

- [x] 6.1 Add the cycle select to the Demand tab (Published and Closed cycles, newest first, default Published else latest Closed, `?cycle=`), fed by `demandFor`, with the badge on the default cycle. Verify `npm run check` passes.

## 7. Checks

- [x] 7.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [x] 7.2 Browser check by the user:
  - MDPs tab filters, count and both exports open in Excel;
  - override and reassign work;
  - add on behalf works;
  - the dashboard shows the tracker, heatmap and exceptions;
  - close a cycle (set its close date to today on Setup, then Close);
  - HR decides what is left;
  - the demand report and its export work;
  - Demand's cycle select works.
