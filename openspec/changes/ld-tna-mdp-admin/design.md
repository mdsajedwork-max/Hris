## Context

See proposal.md (Why). What exists after P3:

- **Data.** `tna/types.ts` has `Cycle.status: 'draft' | 'published'` and `MdpLine.source: 'Self' | 'Supervisor'`. MDPs carry a snapshot, line statuses and a log.
- **Store.** `cycles.svelte.ts` has `published`, `demand` (derived for the published cycle), `checkOf`, `contextFor`, and the employee, supervisor and HR actions. `asApprover(…, 'HR')` lets HR act as supervisor through `hrActsAsSupervisor`.
- **Rules.** `approvals.ts` has `hrQueue`, `slaOf` and `actorRole`. `mdp.ts` has `inDemand`, `demandLines`, `snapshotWho` and `validateMdp`. `cycle.ts` has `isOpen`, `inBusiness`, `inLevel` and `precheck`.
- **UI.** The TNA Cycles page with `?cycle=` shows Setup | HR review tabs once published. `MdpView` handles employee and nominate modes. The Demand tab reads `cycleStore.demand`.
- **CSV.** `progress/metrics.toCsv(header, rows)` and the Blob-download pattern in `PeopleTab.svelte` / `CourseListerTab.svelte` (BOM prefix for Excel).

## Goals / Non-Goals

**Goals:**
- One pure module (`tna/admin.ts`) for roster rows, filters, both exports, dashboard counts and the demand report, covered by the self-check, with the store only adding actions.
- Exports match doc §4.10 column for column.

**Non-Goals:**
- HR admins scoped by business.
- Reopening a closed cycle.
- Server-side export.
- Charts. The dashboard uses tables and bars in the existing styles.

## Decisions

### 1. Types
- `Cycle.status` adds `'closed'`, with `closedAt?`.
- `LineSource` adds `'HR'`.
- `isOpen` already needs `published`, so a Closed cycle is closed for employees with no change. Supervisor actions also require a Published cycle (`asApprover` checks it), so supervisors are read-only after close.

### 2. Roster and filters (`tna/admin.ts`)
- **Row:** `RosterRow { e: Employee; mdp?: Mdp; status: MdpStatus | 'not-started'; department; cluster; level; business; supervisor; trainings }`.
  - From the snapshot when submitted, from the master and current groups otherwise.
  - Built for eligible employees, using `inBusiness`/`inLevel` and including people with no level, as the pre-check does.
- **Filter:** `{ q, business, department, cluster, level, status, category, course, supervisor }`.
  - Course matches a line's courseId or a normalized Additional title.
  - Category matches any line in that category that isn't Rejected.
  - Paging reuses `pageOf` from `requests/needs.ts`.

### 3. Exports
- **Export-1:**
  - training columns come from lines that aren't Rejected, by category;
  - Functional width is the maximum over the rows;
  - Soft, IT and Additional use 2 columns, Physio 1.
- **Export-2:**
  - one row per line, including Rejected;
  - Approved By and Approved On come from the last log entry whose `lineId` is that line, falling back to the MDP-level HR approval for HR Approved lines.
- Both go through `toCsv`, with a BOM prefix at download.
- File names: `MDP-Export-1-<period>.csv`, `MDP-Export-2-<period>.csv`.

### 4. Dashboard and demand report
- **Tracker:** counts over roster rows, grouped by business, cluster and level. Submitted means not Draft and not Not started; approved means Approved.
- **SLA list:** `slaOf` state reminder or escalated.
- **Heatmap:** from `demandLines` (lines still wanted, as recorded), grouped by typeId, each with a breakdown by snapshot level and cluster.
- **Additional requests:** grouped by `normTopic(title)`, with type and line statuses.
- **Exceptions:** `precheck` (unmapped, no supervisor) plus MDPs with `snapshot.manualSupervisor`.
- **Demand report:** lines with status `HR Approved` only, keyed course (or `new:<title>`) × level × cluster × location from the snapshot. It also gives the count of lines not yet HR Approved, Rejected or Deferred on MDPs past the employee.

### 5. Store actions (`cycles.svelte.ts`)
- **`closeCycle(id, today)`:** published, and `today >= closes`; sets `closed` and `closedAt` and saves. Refused before the close date with "It can be closed after <date>".
- **`overrideStatus(mdpId, to, reason)`:** a reason is required; logs `Status changed from X to Y`. Moving to `approved` sets `approvedAt`, and to `pending-hr` sets `sentAt`.
- **`reassignSupervisor(mdpId, supervisorId, reason, today)`:**
  - only for `pending-supervisor`;
  - the new supervisor must be in the master and not the employee;
  - sets `snapshot.supervisorId` and `manualSupervisor: false`, and sets `submittedAt` to today so the waiting time restarts;
  - logs the change.
- **`startOnBehalf(cycleId, employeeId)`:** like `startMdp`, but marked `addedByHr: true` (a new optional field). `submitOnBehalf(mdpId)` validates without contact, sets source `HR` on every line, goes to `pending-supervisor` with a snapshot, and logs role HR.
- **After close:** `hrQueue` adds every `pending-supervisor` MDP of a closed cycle, and `hrActsAsSupervisor` returns true for them. `returnMdp` and `unlock` are refused when the cycle is closed.
- **`demandFor(cycleId)`** generalizes `demand`: the derived property keeps the published cycle for the badge, and the Demand tab calls `demandFor(selected)`.

### 6. UI
- **Cycle tabs.** The TNA Cycles cycle view shows pill tabs: Setup | HR review | MDPs | Dashboard, plus Demand report when Closed. The `view=` values are `setup`, `review`, `mdps`, `dashboard` and `report`.
- **Close cycle** sits on the Setup tab's action bar for a Published cycle, set apart, with the inline confirm showing the counts.
- **MDPs tab** (`components/learning-development/admin/MdpsTab.svelte`):
  - filter selects in a row and a search box;
  - the count line, then Export-1 and Export-2 buttons;
  - a rounded-xl divided list, 25 rows per page;
  - each row has View (`&mdp=` → read-only `ReviewView`, or `HrReviewView` for Pending HR), Print, and a quiet "More" with Override status and Reassign supervisor (inline reason, set apart);
  - **Add on behalf** opens `MdpView` with `actor="HR"` in on-behalf mode.
- **Dashboard tab** (`DashboardTab.svelte`): tracker as stat tiles plus divided lists per dimension, the SLA list, the heatmap as a table with bg-primary intensity cells, Additional requests, and exceptions.
- **Demand report** (`DemandReport.svelte`): a course list with breakdown bars (reusing `Breakdown.svelte`) and Export CSV.
- **MdpView on-behalf mode:** `actor === 'HR' && mdp.addedByHr` hides contact and supervisor editing; Submit calls `submitOnBehalf`.
- **Demand tab:** a cycle select (`?cycle=`, real navigation) when more than one cycle is Published or Closed.

## Risks / Trade-offs

- **Override can produce odd states** (e.g. Approved with Proposed lines) → It is logged with the reason. HR uses it only for exceptions, and Demand and the exports read line statuses, not just the MDP status.
- **Restarting the SLA on reassign** gives the new supervisor a fresh 5 days → Intended: they only just got it.
- **Closing needs the close date reached** → On the sample data it is 30 days away. HR can move the close date to today on Setup and close at once, which covers testing without a dev shortcut.
- **Exports use the mock master**, so email and mobile come only from MDP contact details. Employees without an MDP have blank email and mobile.

## Migration Plan

- No storage key bump: `closed`, `closedAt`, `addedByHr` and source `HR` are additions.
- OpenSpec: archive `ld-tna-mdp-approvals` before this change.
