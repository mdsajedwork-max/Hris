## Why

`LMS_TNA_Workflow_Plan.md` ends HR consolidation with **closing the cycle** and producing the **TNA demand report** (§3 S3 D3–D4). HR runs it from an **admin panel** with an MDP count, filters, row actions, Export-1 and Export-2, and dashboards (§4.10). P3 made MDPs approvable, but HR still can't see every MDP in one list, act on exceptions, export, or close a cycle. P5 plans only from the approved lines of a closed cycle (§6). This is roadmap phase **P4**, doc §13 sprint 4: *"HR can close cycle from system."*

## What Changes

- **New: MDPs tab** on a cycle in TNA Cycles (beside Setup and HR review):
  - **List:** one row per eligible employee (with or without an MDP), with a live **MDP count** for the filters.
  - **Filters:** business, department, cluster, level, status, category, training title, supervisor, and a search by name or staff ID.
  - **Row actions:**
    - **View** and **Print** (approved MDPs);
    - **Override status** (reason required, recorded in the log);
    - **Reassign supervisor** for an MDP waiting for a supervisor (reason required, recorded).
  - **Add MDP on behalf** of an employee who has none: HR fills the form for them. Lines get source **HR**, and the MDP goes to their supervisor like any submitted MDP.
- **New: exports** of the filtered list as CSV, in the shapes of doc §4.10:
  - **Export-1**, one row per employee: staff ID, name, designation, level, department, cluster, business, email, mobile, supervisor, period, status, Soft 1–2, IT 1–2, Physio, Functional 1–n, Additional 1–2;
  - **Export-2**, one row per employee × training, in the sample-database shape: SL, enroll number, name, designation, cluster department, training name, training category, level, business, line status, approved by, approved on.
- **New: Dashboard tab** for a cycle:
  - **Submission tracker:** eligible vs submitted vs approved, by business, cluster and level;
  - **Pending with supervisor past the SLA**, with how long each has waited;
  - **Demand heatmap:** training × level and training × cluster, counting headcount of lines still wanted;
  - **Additional requests list**;
  - **Data exceptions:** unmapped designations, missing supervisor, manual supervisors.
- **New: close a cycle.** Allowed on or after its close date, confirmed in place with the counts of MDPs not yet approved. A Closed cycle is read-only for employees and supervisors.
  - HR **acts on behalf** on what is left: any Pending Supervisor MDP appears in HR review for HR to decide as supervisor (doc §5 "HR can approve on behalf after cycle close"). Pending HR MDPs are decided as before.
  - Return and Unlock are not offered after close, since nobody could act on them.
  - Draft MDPs stay Draft and never count.
  - Closing frees the way to publish the next cycle.
- **New: demand report** for a closed cycle: HR-approved lines by course × level × cluster × location with headcount, Additional new courses listed, and a CSV export. It is the input P5 plans batches from.
- **Demand tab:** a cycle select listing Published and Closed cycles, newest period first, defaulting to the Published cycle or else the latest Closed one.
- **Line source** gains **HR**, for lines entered by HR on behalf.

**Defaults:**
- Closing is refused before the close date (the doc's window is the nomination month); on the close date itself it is allowed.
- Override status changes the status only and logs it; trainings keep their statuses.
- Reassign supervisor changes the MDP's recorded supervisor and restarts its waiting time.
- Exports cover the rows the filters show.
- HR acting after close is recorded with role HR.

**Out of scope:**
- Business-scoped HR admins (doc §9 data scope).
- Batches, assignment and enrollment (P5).
- Attendance loop, history write-back and the TNA-vs-delivered, man-hours and cost reports (P6).
- Email.

## Capabilities

### New Capabilities
- `ld-mdp-admin`: the MDPs tab (list, count, filters, view and print, override status, reassign supervisor, add on behalf), Export-1 and Export-2, the Dashboard tab, closing a cycle with HR acting on behalf, and the demand report.

### Modified Capabilities
- `ld-tna-cycles`:
  - "TNA Cycles page": statuses include Closed;
  - "Delete a draft cycle": closing now lives in `ld-mdp-admin`; this requirement keeps delete only and drops the P4 note.
- `ld-mdp-approvals`: "HR review" adds after-close acting on behalf, and no Return or Unlock after close.
- `ld-mdp`: "MDP lines and snapshot" adds line source HR.
- `ld-training-requests`: "Demand tab" gains the cycle select over Published and Closed cycles.

## Impact

- **Data:**
  - `tna/types.ts`: cycle status `closed` and `closedAt`, line source `HR`;
  - `tna/admin.ts` (new, pure): roster rows, filters, export rows and CSV, dashboard counts, the demand report;
  - `tna/approvals.ts`: the HR queue after close;
  - `tna/cycles.svelte.ts`: close, override, reassign, add on behalf, `demandFor(cycle)`;
  - `tna/cycle.ts`: `isOpen` treats Closed as closed.
- **UI:**
  - TNA Cycles cycle tabs: Setup | HR review | MDPs | Dashboard, and Demand report for a closed cycle;
  - components under `components/learning-development/admin/`;
  - Demand tab with a cycle select;
  - `training/selfcheck.ts`.
- **Storage:** no key bump; Closed is a new status value.
- No new dependencies.
- **Ordering:** depends on `ld-tna-mdp-approvals` (archive it first).
