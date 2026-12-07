## Context

See proposal.md, under Why. The relevant parts of the app today:
- **Roles:** `role.svelte.ts` has `LdRole = 'admin' | 'trainer' | 'employee'`, `use(role)` and `setPerson`. `menu.ts` has `PANEL_ACCESS`, `ADMIN_ONLY` and `canOpen`.
- **TNA page:** it reads `cycleStore.mdps` and the view components filter by cycle.
- **HOD:** `approvals.ts` has `hodOf` (top of the reporting line) and `teamOf`.
- **Exports:** `admin.ts` `export2(rows, cycle)` builds Export-2 CSV from roster rows.
- **Logs:** each MDP keeps `log: LogEntry[]` (`at`, `by`, `role`, `action`, `lineId?`, `comment?`).

## Goals / Non-Goals

**Goals:**
- One scope predicate applied where the TNA page selects data, so every view and export obeys it without per-component logic.
- Super Admin views reuse existing logs and exports.

**Non-Goals:**
- Real authentication or permissions enforcement on a server.
- Scoping the non-TNA L&D pages, which keep today's access.

## Decisions

### 1. Super Admin role

- **Role and panels:** `LdRole` adds `'superadmin'` (label "Super Admin"). `PANEL_ACCESS`: learn, teach and manage include it. `canOpen` treats it like admin for `ADMIN_ONLY`.
- **People:** `peopleFor('superadmin')` is every employee.
- **Where it shows:** the Learn pages show the person's own data as for the other roles. The TNA page's Master data shows two more views for it, `audit` and `roles`, added to `MASTER_VIEWS` but visible only when `ldRole.role === 'superadmin'`.
  - `resolve` sends a non-superadmin asking for them to `level`.

### 2. Access store

`tna/access.svelte.ts`, saved under `ld-tna-access-v1`:
- `admins: { personId: string; businesses: string[] }[]`, where an empty list means all businesses;
- `add(personId)`, `remove(personId)`, `setScope(personId, businesses)`;
- `scopeOf(personId): string[] | null` (null means all).

**Seed:** two HR admins, one all-business and one scoped to Foods, picked from Head Office employees. The dev simulator's admin person list puts HR admins first and shows "Scope: Foods" under the person select.

### 3. Scope predicate

`tna/scope.ts`: `inScope(business, scope)`, and `scoped(mdps, employees, scope)`, which returns the MDPs whose snapshot or master business is in scope.

The TNA page computes `scope = ldRole.role === 'admin' ? accessStore.scopeOf(ldRole.personId) : null`. Views get scoped data through a small context: `setContext('tnaScope', scope)` and `getScope()`. The components that list people or MDPs filter through `scoped(...)` (MdpsTab via `roster`, HrReview via `hrQueue`, DashboardTab, DemandTab and DemandReport via the MDP list, PlanTab via the `courseSummary` MDP list, DeliveryReport). Their `cycleStore.mdps` reads become `scopedMdps`, a one-line change each.

> ponytail: a context plus one predicate rather than a scoped store. If scope ever applies outside the TNA page, move it into `cycleStore` selectors.

The scope chip ("Scope: Foods") sits in PageHero's eyebrow line.

### 4. Audit log

`tna/audit.ts`:
- `auditRows(mdps, cycles)` flattens to `{ at, by, role, action, comment, employeeId, period }`;
- `filterAudit(rows, f)`;
- `auditCsv(rows)`.

Cycle-level events (published, closed) aren't logged per MDP today, so the cycle store's `publish` and `closeCycle` gain a `cycle.log` (`{ at, by, action }[]`) that the audit includes with no employee. The catalogue import's note (G3) is also stored on the catalogue history and included.

`AuditLog.svelte` has a filter row (cycle select, role select, actor search, action search, from and to dates), a divided list paged 50 at a time, and Export.

### 5. Roles view

`Roles.svelte`:
- **HR admins:** divided rows with name, staff ID, a scope multi-select (Checkbox rows in a small popover-free inline expander), and Remove with an inline confirm. "Add HR admin" uses an employee search.
- **Heads of department:** derived (`hodOf` over employees: distinct tops of reporting lines) with their department headcount, read-only.
- **Supervisors:** a count with an expandable list, read-only.

### 6. Department view and exports

- **Team page:** a `Team | Department` pill pair appears when the acting person is a head (`EMPLOYEES.some(e => hodOf(e.id) === me && e.id !== me)`). Department lists every MDP of people whose `hodOf` is them, in the chosen cycle, with the status filter, rows opening the read-only MDP view.
- **Export:** builds roster rows for those MDPs (`roster` from `admin.ts`, limited to their employee ids) and downloads `export2(rows, cycle)`. The same applies to the Team list.

### 7. Guide

Act 8 gets a role card (as Super Admin) and a step on `/learning-development/tna?view=audit&q=<employeeId>`, where the AuditLog reads `q` as the actor or employee filter (target `audit-log`). Its text covers the audit, business scope and the department view, in `{ en, bn }`.

The guide's `As` adds `'superadmin'`, and role mapping uses `ldRole.use('superadmin')`. The end of the guide restores the saved role as before.

## Risks / Trade-offs

- [Scope missed in a component] → the self-check asserts scoped versions of `roster`, `hrQueue`, `demandReport` and `courseSummary` give only in-scope people. The components use those same inputs.
- [A role switch lands on a page that role can't open] → the guide always opens pages the step's role can open. The access message remains the fallback.
