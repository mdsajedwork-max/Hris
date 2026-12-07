## Why

The TNA work is spread across two Manage pages:
- **Training Needs** holds the master data (Levels, Clusters, Course & training lister) and the live Demand of a cycle.
- **TNA Cycles** holds setup, HR review, MDPs and Dashboard, plus Calendar, Plan, Delivery and the Demand report. These last four appear only once a cycle is closed.

HR can't find planning. They see demand on one page, while planning from it happens on another page behind tabs that stay hidden until the cycle closes, and demand itself is split across the two pages. The doc describes one flow: setup, nomination, review, consolidation, plan, delivery (`LMS_TNA_Workflow_Plan.md` §3). The app should present it in one place, in that order, with navigation that always shows what comes next.

## What Changes

- **New: one page, "Training Needs Analysis"**, replacing the TNA Cycles and Training Needs menu items with a single Manage item. Only the L&D Admin can open it.
- **Two sections** behind a segmented switch at the top:
  - **Master data:** Levels, Clusters, Course & training lister. These are not tied to a cycle.
  - **Cycles:** a cycle dropdown showing each cycle's period and status, with New cycle beside it.
- **The cycle's work as four numbered stages**, in the doc's order. Each stage holds a few views:
  - **1 Setup:** the cycle editor (dates, rules, pre-check, publish, close);
  - **2 Collect:** HR review, MDPs, Dashboard, Demand;
  - **3 Plan:** Calendar, Plan;
  - **4 Deliver:** Delivery.
- **Stages are never hidden.** A stage the cycle hasn't reached shows as locked. Opening it explains why (for example "Planning opens once the cycle is closed") and links to the step that unlocks it.
- **Demand in one place:** the Collect stage's Demand view shows the live folder drill-down for the selected cycle. Once the cycle is closed, it adds a **Report** view (the former Demand report, with its CSV).
- **Sensible landing:** opening a cycle lands on the stage that fits its status:
  - Draft lands on Setup;
  - Published lands on Collect › HR review;
  - Closed lands on Plan › Calendar.

  Opening the page with no cycle chosen picks the published cycle, else the latest closed one, else the latest draft.
- **The attention panel follows the context:** in Master data, the people-group checks; on Setup, the pre-check; elsewhere, that stage's items.
- **Old addresses still work:** `/learning-development/needs?…` and `/learning-development/tna-cycles?…` redirect to the matching section, cycle and view. All in-app links move to the new address.
- **BREAKING (menu):** TNA Cycles and Training Needs leave the Manage menu, replaced by Training Needs Analysis. Trainers, who could open Training Needs by its address, no longer can; it was never in their menu.

No data, store or rule changes: the existing tab components move into the new page as they are.

## Capabilities

### New Capabilities
- `ld-tna-workspace`: the single TNA page, with its sections, cycle dropdown, the four stages and their views, locked stages, default landing, the context-aware attention panel, and redirects from the old addresses.

### Modified Capabilities
- `ld-role-panels`: "Grouped L&D menu by role" and "Page access by role": one Training Needs Analysis item, admin only.
- `ld-tna-cycles`: "TNA Cycles page" is removed, superseded by `ld-tna-workspace`.
- `ld-training-requests`: "Demand tab" becomes the Demand view of the Collect stage, using the page's cycle dropdown instead of its own.
- `ld-mdp-admin`: "Demand report" becomes the Report view inside Demand for a closed cycle.

## Impact

- **Routes:**
  - new `src/routes/learning-development/tna/+page.svelte`;
  - `needs/` and `tna-cycles/` become redirect-only (`+page.ts` with `redirect`).
- **Components:**
  - new `components/learning-development/tna/` with `TnaNav.svelte` (section switch, cycle dropdown, stage stepper and view pills) and `LockedStage.svelte`;
  - `needs/DemandTab.svelte` takes the cycle as a prop and drops its own select;
  - internal links are updated in DashboardTab, CourseBatches, CategoriesTab, CalendarTab, CycleEditor and DemandTab.
- **Data:**
  - `menu.ts`: one item, and `tna` added to ADMIN_ONLY;
  - `training/selfcheck.ts`: access and redirect-mapping asserts.
- No new dependencies.
- **Ordering:** after `ld-tna-calendar-budget`.
