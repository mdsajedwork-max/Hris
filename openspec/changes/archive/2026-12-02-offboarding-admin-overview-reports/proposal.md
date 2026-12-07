## Why

Offboarding has desks for doing the work (Team Exits, Exit Desk, Department Desk, Approval Desk) but nowhere to see how the whole process is going. An admin cannot tell where cases get stuck, which departments slow clearance, why people leave, or pull a list for an audit or a meeting. L&D already has an Overview dashboard; Offboarding needs the same, plus a place for standard reports.

## What Changes

- **Two new Offboarding pages**, at the top of the Offboarding menu (above Team Exits):
  - **Admin Overview** at `/offboarding-management/admin-overview`.
  - **Reports** at `/offboarding-management/reports`.
- **Admin Overview** is a read-only dashboard in the desk v3 style:
  - **Hero figures:** active exits, overdue items, average days from submission to payment, and settlement amount still to pay.
  - **Five tabs:**
    - **Overview:** insight tiles, the stage funnel, exits by month, and reasons for leaving.
    - **Pipeline:** cases per stage, average days in each stage against its SLA, and stuck cases that link to the Exit Desk.
    - **Clearances:** speed of each department, rejection share, dues and asset damage, and open checklist items.
    - **Exit interview:** average rating per question, the "would rejoin" split, top reasons, and anonymous written suggestions.
    - **Attrition:** exits by department, route, tenure band and job type, and notice served against required.
  - **Chart links:** a chart can open the matching report with its filter already set.
- **Reports** is a two-pane page:
  - **Left:** a catalogue of 8 reports with row counts. These are:
    - Exit register
    - Pending clearances
    - Overdue / SLA breaches
    - Settlement & payments
    - Notice shortfall
    - Asset damage & dues
    - Withdrawals
    - Exit interview summary
  - **Right:** the selected report, with a filter bar (period, department, route, stage, exit type), a sortable table with a totals row where amounts apply, **Export CSV**, and **Print**.
- **Exit interview privacy:** answers only ever appear as totals and averages. No name or single person's answers are shown. Written suggestions are shown without names and shuffled. A group smaller than 3 answers shows "Too few answers to show".
- **Data:** everything is read from the existing case registry (about 30 sample cases). No new storage and no new sample data.
- **Not in scope:**
  - role gates for these pages (they are open like Exit Settings)
  - PDF or Excel export
  - scheduled or emailed reports
  - saved custom reports

## Capabilities

### New Capabilities
- `offboarding-admin-overview`: the Admin Overview dashboard, covering its hero figures, tabs, charts, links into reports, and exit interview privacy.
- `offboarding-reports`: the Reports page, covering the report catalogue, filters, table, totals, CSV export and print.

### Modified Capabilities
_None. There are no main specs yet._

## Impact

- **New routes:** `src/routes/offboarding-management/admin-overview/+page.svelte` and `src/routes/offboarding-management/reports/+page.svelte`.
- **New metrics module:** pure functions over `ExitRequest[]`, in `src/lib/data/exit-cases/analytics.ts`.
- **New report definitions:** in `src/lib/data/exit-cases/reports.ts`.
- **New UI components:** under `src/lib/components/admin-overview/` and `src/lib/components/reports/`.
- **Reused:** the L&D chart components (`Donut`, `Funnel`, `HBars`, `Columns`, `InsightTile`, `TrendChart`, `viz.css`) are reused as they are.
- **Sidebar:** `src/lib/components/layout/Sidebar.svelte` gets two links at the top of the Offboarding list.
- **Mind map:** `src/lib/data/offboarding-map/mindmap.ts` gets the two pages and their targets.
- **Dependencies:** no new dependencies. CSV export is built in code and print uses the browser.
