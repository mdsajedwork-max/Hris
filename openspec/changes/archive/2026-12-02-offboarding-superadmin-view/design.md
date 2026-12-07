## Context

The acting role is `roleContext.role` from `src/lib/data/exit-cases/role.svelte.ts`. It defaults to `employee`, is saved under `exit-role-v1`, and can be changed in the Dev simulator. The desks use it in two ways:

- **As a gate:** `allowed={role === 'supervisor' | 'hr'}` on Team Exits and Exit Desk, and `role !== 'hr' | 'sysadmin'` on Create and Exit Settings. The content of these pages already uses fixed roles (for example `visibleCases(..., 'supervisor')`).
- **As the content:** on Department Desk and Approval Desk, `const role = $derived(roleContext.role)` feeds `actionsForRole`, `deptCases` / `stepFor`, `ROLE_VIEW`, the stats, and the `role` prop of `DeptCaseView` / `ApprovalCaseView`, which records it in signatures.

`deskBadge(deskRoles, acting, cases)` already returns the total for all lanes when `acting` is not one of `deskRoles`.

L&D works the same way: it adds `superadmin` with `isAdmin()`, makes it the default, and bumps the key to `ld-role-v2`.

## Goals / Non-Goals

**Goals:**
- A Super Admin who never has to switch roles to see or act on any desk.
- The smallest diff: the desks keep their per-role logic and are given the lane as their role.

**Non-Goals:**
- A merged view of every lane in one list.
- Changing the mind-map `actAs` / `?demo=` behaviour. It still switches to the role of the shape you clicked, and you switch back to Super Admin in the Dev simulator.
- Real authentication or permissions.

## Decisions

**D1. `superadmin` joins the `Role` union, and becomes the default under the key `exit-role-v2`.**
The label and person are both "Super Admin". The Dev simulator lists roles from `ROLE_LABEL`, so it picks this up automatically. Bumping the key matches what L&D did with `ld-role-v2`, so an old saved "employee" doesn't hide the new default.

**D2. Each multi-role desk gets one derived value, its `lane`, and every place that read `role` reads `lane` instead.**
```
lane = role is one of this desk's lanes ? role
     : role === 'superadmin'            ? picked lane
     : role                              (not a lane, so the gate denies it)
```
Everything downstream (`isLane` / `isDept`, actions, queue, `ROLE_VIEW`, stats, the case view's `role` prop) uses `lane`, so it behaves exactly as it does for a single role. Signatures record a real lane role, and the workflow never sees `superadmin`.
*Alternative considered:* teach `actionsForRole` and the other helpers about `superadmin`. That touches the data layer and breaks signing, so it was rejected.

**D3. Picking a lane: `?lane=`, then the lane with the most waiting items, then the first lane.**
This is a page `$state`, seeded the same way `?tab=` already is on these pages. The default is the lane with the highest `actionsForRole(lane).length`, with ties going to the order the tabs are shown in. It isn't saved. When you go back to the list from a case, the busiest lane is picked again, which is good enough for a demo.

**D4. No lane picker on the page (revised after review).** An in-hero "Acting as" row was built first and removed at the user's request; to work another lane, act as it in the Dev simulator.

**D5. Simple gates: add `|| role === 'superadmin'`.**
This applies to Team Exits, Exit Desk, Create and Exit Settings. A shared helper such as `canAct(role, 'hr')` is optional, and only worth it if it shortens these four places.

**D6. Sidebar: no change expected.**
`deskBadge` already sums all lanes for a role that isn't on the desk. Check this rather than rewrite it.

## Risks / Trade-offs

- [Super Admin signs as a lane, which looks like "the CFO approved"] → Accepted for a mock. This is the same as acting as that role in the Dev simulator today.
- [Approval Desk adds an Overdue tab only for `role === 'gcpo'`] → Those checks must read `lane`, so the GCPO tab shows Overdue. Search each desk for leftover uses of `role` after the edit.
- [Mind-map clicks leave you in a single role] → Out of scope for now (see Non-Goals). The Dev simulator switches you back.
