## Purpose

One page for the whole Training Needs Analysis: master data, and each cycle's work in the doc's order (setup, collect, plan, deliver), with navigation that always shows what comes next and why a step is not open yet.

## ADDED Requirements

### Requirement: Training Needs Analysis page
The L&D Manage menu SHALL have one **Training Needs Analysis** item, in the place of TNA Cycles and Training Needs, opening `/learning-development/tna`. Only the L&D Admin SHALL open it; anyone else SHALL get the no-access message. The page SHALL have one header and two sections, chosen with a segmented switch at the top of the content:
- **Master data:** views Levels, Clusters, Course & training lister.
- **Cycles:** one cycle at a time.

The selected section, cycle and view SHALL be kept in the address, so reloading or sharing the link opens the same place.

#### Scenario: One menu item
- **WHEN** the L&D Admin opens the Manage menu
- **THEN** it shows Training Needs Analysis, and neither TNA Cycles nor Training Needs

#### Scenario: Switch section
- **WHEN** the admin is on a cycle's Plan stage and selects Master data
- **THEN** the Levels view opens, and selecting Cycles returns to that cycle's Plan stage

### Requirement: Cycle picker
In the Cycles section a dropdown SHALL list every cycle, newest period first, each as its period and status (Draft, Published or Closed). The selected cycle's open and close dates SHALL show beside it. **New cycle** SHALL sit beside the dropdown and create a Draft cycle and open its Setup. The dropdown's first entry, **All cycles**, SHALL show every cycle as a list with period, open and close dates, status, offerings once published and how many MDPs were submitted, each opening that cycle. With no cycle at all, the section SHALL show an empty state with New cycle.

#### Scenario: Pick a cycle
- **WHEN** the admin picks the closed 2025-2026 cycle in the dropdown
- **THEN** that cycle opens on its default stage

#### Scenario: No cycles
- **WHEN** there is no cycle
- **THEN** the Cycles section says no cycle exists yet and offers New cycle

### Requirement: Stages and views
A cycle's work SHALL be shown as four numbered stages, in this order, each with its views:
1. **Setup:** the cycle editor (dates, rules, pre-check, publish, close).
2. **Collect:** HR review, MDPs, Dashboard, Demand.
3. **Plan:** Calendar, Plan.
4. **Deliver:** Delivery.

The stages SHALL always be visible. A stage is open as follows:
- Setup: always.
- Collect: once the cycle is Published or Closed.
- Plan and Deliver: once the cycle is Closed.

A stage not yet open SHALL be shown as locked. Opening it SHALL show why ("Collecting opens once the cycle is published" or "Planning opens once the cycle is closed") with a link to Setup, and none of its views. The views of the open stage SHALL show as a second row under the stages. The views named by other capabilities as tabs of a cycle in TNA Cycles (HR review, MDPs, Dashboard, Calendar, Plan, Delivery) SHALL be these views, with the same behaviour.

#### Scenario: Locked stage
- **WHEN** the selected cycle is Published and the admin opens Plan
- **THEN** the page says planning opens once the cycle is closed, links to Setup, and shows no Plan views

#### Scenario: Views of a stage
- **WHEN** the admin opens Collect on a published cycle
- **THEN** HR review, MDPs, Dashboard and Demand are offered, with HR review showing its count

### Requirement: Default landing
Opening a cycle without a view SHALL open:
- for a Draft cycle, Setup;
- for a Published cycle, Collect › HR review;
- for a Closed cycle, Plan › Calendar.

Opening the page with no cycle and no section SHALL select the Published cycle, else the latest Closed one, else the latest Draft, and open it as above. With no cycle it SHALL open the Cycles section's empty state.

#### Scenario: Closed cycle lands on planning
- **WHEN** the admin opens a Closed cycle
- **THEN** Plan › Calendar is shown

### Requirement: Attention panel
The page's side panel SHALL follow the context:
- in Master data: people without a level or cluster, and groups nobody falls into;
- on Setup: the cycle's pre-check (no level, no cluster, no supervisor, not enough to choose from);
- on Collect: MDPs waiting past the SLA and lines still undecided;
- on Plan and Deliver: courses still to place, below-minimum batches and no-shows not yet re-batched.

Each item SHALL link to the view where it is fixed.

#### Scenario: Context
- **WHEN** the admin moves from Setup to Plan on a closed cycle
- **THEN** the panel changes from the pre-check to courses still to place and below-minimum batches

### Requirement: Old addresses
The old pages SHALL redirect to the TNA page:
- `/learning-development/needs?tab=level|cluster|lister` → that Master data view;
- `?tab=demand` (with `cycle`) → that cycle's Demand view;
- any other or no `tab` → Levels.
- `/learning-development/tna-cycles?cycle=<id>&view=<v>` → that cycle and view, with `view=report` → the Demand view's Report;
- with no view → the cycle's default landing;
- with no cycle → the page's default landing.

#### Scenario: Old link to the lister
- **WHEN** someone opens `/learning-development/needs?tab=lister`
- **THEN** the TNA page opens on Master data › Course & training lister

#### Scenario: Old link to Plan
- **WHEN** someone opens `/learning-development/tna-cycles?cycle=c1&view=plan`
- **THEN** the TNA page opens cycle c1 on Plan › Plan
