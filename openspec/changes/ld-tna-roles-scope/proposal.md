## Why

Doc §9 sets who sees and does what:
- **Supervisor:** a team view of the admin list.
- **HOD:** a department view, beyond acting on escalations.
- **HR Admin:** can be restricted per **Business** (group scale: the admin panel shows 11,059 MDPs).
- **Super Admin:** owns the **audit log** and **role management**.

The app has only Employee, Trainer and L&D Admin:
- an HR admin always sees every business;
- heads only see escalations;
- supervisors' Team MDPs has no export;
- there is no Super Admin, no single audit log, and no way to assign HR admins or their scope.

This is phase G4 of the doc-gap plan, kept at demo depth with no backend.

## What Changes

- **New role: Super Admin** in the dev simulator.
  - It sees the Learn and Manage panels like the L&D Admin, never scoped to a business, plus two Master data views in Training Needs Analysis: **Audit log** and **Roles**.
- **Audit log:**
  - every MDP's history across all cycles in one list: when, who, role, action, comment, employee, cycle;
  - filters for cycle, role, actor, action text and date range, newest first, 50 at a time;
  - CSV export.
  - It also lists catalogue imports and cycle setup changes that are already logged.
- **Roles:**
  - The Super Admin lists the **HR admins** (people who may act as L&D Admin) and assigns each a **business scope**: all businesses, or one or more.
  - HODs and supervisors are shown read-only, as they come from reporting lines.
  - Adding and removing an HR admin is confirmed in place. Assignments are saved.
- **HR Admin business scope:**
  - When the acting L&D Admin has a scope, Training Needs Analysis shows only that scope's employees and MDPs: MDPs, HR review, Dashboard, Demand and its report, Plan pools, Delivery, and the exports.
  - A "Scope: Foods" chip shows in the header.
  - Master data (levels, clusters, catalogue) stays group-wide.
  - The dev simulator shows the acting admin's scope.
- **HOD department view:** a department head's Team MDPs gains a **Department** view.
  - It shows every MDP of people under them in the reporting line, read-only, with the status filter and the cycle dropdown.
  - It has an **Export** button producing CSV in the Export-2 shape.
- **Supervisor team export:** Team MDPs' team list gains the same **Export** for their team.
- **Guide:** a step in act 8 switches to Super Admin and shows the audit log holding the demo's own steps (submitted, approved, sent to HR, HR approved, closed). It explains business scope and the HOD view, in English and Bangla.

## Capabilities

### New Capabilities
- `ld-tna-access`: the Super Admin's audit log and roles, HR admin business scope, the HOD department view, and team and department exports.

### Modified Capabilities
- `ld-role-panels`: "Grouped L&D menu by role", "Page access by role" and "Acting person" add the Super Admin, and the admin's scope in the simulator.
- `ld-demo-guide`: adds the guide step for roles and the audit log.

## Impact

- **Data:**
  - `role.svelte.ts`: `LdRole` gains `'superadmin'`, plus `scope` from the access store;
  - `tna/access.svelte.ts` (new): the HR admin list `{ personId, businesses[] }`, persisted, with add, remove and set scope;
  - `tna/audit.ts` (new, pure): flatten logs, filter, CSV;
  - `tna/scope.ts` (new, pure): `inScope(business, scope)`, applied in the TNA page's data selectors;
  - `menu.ts`: PANEL_ACCESS and ADMIN_ONLY include superadmin.
- **UI:**
  - `components/learning-development/access/{AuditLog,Roles}.svelte`;
  - TNA page: the views for Super Admin and the scope chip;
  - the Team page Department view and Export;
  - LdDevSimulator: the Super Admin option and scope display.
- **Guide:** step and marker.
- **Self-check:** `training/selfcheck.ts`.
- No new dependencies.
- **Ordering:** after `ld-tna-master-import`.
