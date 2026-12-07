## Context

This builds on `clearance-checklist-templates`. Templates are saved in the `checklists` settings group as `Record<clearanceId, string[]>`. `applyToConfig` writes each list onto `CLEARANCE_CATALOG[].checklist`, and `buildClearances(profile, route, receivedAt)` copies that list into each case when HR accepts. The employee's department is `profile.department`, a free-text field (the sample data has "Information Technology", "Production" and "Sales"). There is no department master list in Offboarding.

## Goals / Non-Goals

**Goals:** department lists with an add or replace mode, resolved once when HR accepts, with the smallest change to existing readers.

**Non-Goals:** lists by route or designation, a department master list, and changing cases that are already open.

## Decisions

**D1. A new shape for the settings group, with old saves migrated.**
```ts
interface DeptList { dept: string; mode: 'add' | 'replace'; items: string[] }
checklists: Record<string, { global: string[]; departments: DeptList[] }>
```
`settings.load` turns an old plain array into `{ global: arr, departments: [] }` before applying it, which is one guarded line in the group merge. `readConfig` builds `{ global: d.checklist ?? [], departments: d.checklistByDept ?? [] }`.
*Alternative:* a separate `checklistsByDept` group. Rejected, because two groups for one tab would need two Save and Restore paths.

**D2. The catalog carries the department lists, and `buildClearances` resolves them.**
- `ClearanceDef` gets `checklistByDept?: DeptList[]`, and `applyToConfig` writes both lists.
- A pure helper `resolveChecklist(def, department)` in `clearance.ts` normalises names (trim, lower case, collapse spaces), picks the matching list, builds `add` (global then department items) or `replace` (department items only), and drops duplicate labels case-insensitively.
- `buildClearances` calls it with `profile.department`. Nothing else reads templates.

**D3. Departments are read, never created (revised).**
The tab lists `HRIS_DEPARTMENTS` (`src/lib/data/departments.ts`, a stand-in for the HRIS department master, which is managed elsewhere) together with departments on employee records and any that already have saved lists. There is no add, rename or delete here.

**D4. The editor layout (revised: one global department list).**
One row of department chips sits above all clearances: "All departments", then each existing department (D3) with how many clearances give it a list. Picking a department switches every clearance block to that department: "Give <dept> its own list" if it has none, otherwise its list. "Reset <dept> to global lists" (with an in-place confirm) removes its lists from every clearance. Originally this was per-clearance chips; the user asked for one global list instead. A department's list shows a mode selector ("Add to global" / "Replace global") and "Use the global list instead". With "Add to global", the global items are shown greyed above the department items so the admin sees the full result.

**D5. Validation keys.**
- Item errors use the key `${id}.global.${i}` or `${id}.dept.${j}.${i}`.
- Department name errors use `${id}.dept.${j}.name` (empty, or a duplicate after normalising).

The tab maps these keys onto its rows.

## Risks / Trade-offs

- [Free-text department names can drift, e.g. "IT" vs "Information Technology"] → Suggestions come from the case data, and matching ignores case and spacing. A master list can come later if drift becomes a real problem.
- [This depends on `clearance-checklist-templates` being in the code] → It is applied. Archive that change first so the specs stay ordered.
- [The migration branch is code that only runs for older saves] → It is one line, and it keeps an admin's saved global lists.
