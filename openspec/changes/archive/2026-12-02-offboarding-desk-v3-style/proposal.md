## Why

The Offboarding desks still use the older v2 desk frame: an amber "Needs you" panel on the left, small pill tabs, grids of case cards, and a GlowCta in the tab row. The L&D Manage and Learn pages have moved to Desk Page Pattern v3 (`hris-design-system.md` Part 8). Going from L&D to Offboarding now feels like going back a version. This change moves the four role desks, their opened cases and Exit Settings onto v3, so both modules look the same.

## What Changes

- **"Needs you" becomes a tab.** The amber panel is removed from Team Exits, Exit Desk, Department Desk and Approval Desk. What the role has to do now appears as the first main tab ("Needs you · N"; Exit Desk keeps its existing "Inbox" tab for this). That tab opens by default when it has items. Each action is a full-width row, newest due date first.
- **Main tab row.** The existing pill tabs and filter chips become `mainTab` tabs: 56px, square, icon, label and count. There is one tab row per page, flush under the hero.
  - Team Exits: Needs you · All · To forward · Exit tasks · Settlement and payment · Closed
  - Exit Desk: Inbox · Accept · Exit tasks · Top Sheet · Returned · Close
  - Department Desk: Needs you · then the role's tabs (Clearances / Payments / Signatures)
  - Approval Desk: Needs you · Files · Overdue (GCPO)
- **Controls at the end of the row.** The month slider becomes a square, 56px-high control at the right end of the tab row. "Create exit case" (Exit Desk) and "Report a death" (Team Exits) become the 56px main-action block there, replacing GlowCta.
- **Alert strip.** Overdue SLA items appear as one red strip under the tab row, only when there are any. It replaces the "Overdue" call-outs that used to live in the panel.
- **Full-width lists.** The case-card grids become full-width rows with lines between them, square corners, and a dashed empty state. Each row shows the name, designation and route, a stage progress bar, the stage, the SLA mark, and "N for you".
- **Opened case.** A title band (eyebrow, name, stage, status chip) replaces `EmployeeCard`, and replaces the HR summary panel on Exit Desk. The body sections become full-width sections divided by lines. Decisions use the joined square pair (primary first), and destructive or bulk actions confirm in place.
- **Exit Settings.** The left attention panel goes. Problems become alert strips ("Mark confirmed" stays as the strip's action), and the setting groups become a `mainTab` row.
- **Hero stats stay**, as in the L&D Learn variant.
- **Not in this change:** Self exit process (overview, apply form, tracker, settlement statement). It will be its own change, because it has 39 components. The offboarding mind map is also out of scope.

## Capabilities

### New Capabilities
- `offboarding-desk-v3-style`: the look and layout of the Offboarding role desks, their opened cases and Exit Settings, following Desk Page Pattern v3.

### Modified Capabilities
_None. There are no main specs for Offboarding. `offboarding-superadmin-view` (in flight) is unaffected: lanes and gates stay as they are._

## Impact

- Routes: `offboarding-management/{team-exits,exit-desk,department-desk,approval-desk,exit-settings}/+page.svelte`.
- Case views: `team-exits/CaseView`, `exit-desk/CaseWorkspace` + `CaseSummary`, `department-desk/DeptCaseView`, `approval-desk/ApprovalCaseView` (and their decision controls), `exit-cases/CaseHeader`, `ClearanceDecision`.
- New in `src/lib/components/exit-cases/`: a list row for cases, a row for the "Needs you" actions, and the title band.
- `DeskShell` is not changed. L&D Learn/Teach and Appraisal use it too, and `CaseCard` stays for L&D. Offboarding stops passing `panelTitle`, `panel` and `summary`.
- No data, workflow or route changes.
