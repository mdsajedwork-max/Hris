## Why

Notice rules, SLAs, escalation thresholds, benefit and settlement rules, the Delegation of Authority (DoA) matrix and document wording all live as constants in code. Five FRD open issues (O-1, O-3, O-4, O-6, plus DoA limits) are waiting on business answers, and the FRD gives the System Admin the job of configuring rules, workflows, DoA and templates (FR-APR-03, section 5). Changing a value should not need a developer.

## What Changes

- **System Admin role** and an **Exit Settings** sub-menu (`/offboarding-management/exit-settings`) for that role only. By the FRD the System Admin has **no access to case content**: the screen shows configuration only, never cases.
- **Settings store**: defaults stay as the constants in code; overrides are saved locally and applied over those constants when the app loads, so existing code reads the new values without refactoring. Each tab can **Restore defaults**.
- **Tabs**:
  - **Notice rules**: days per job type (O-1).
  - **SLAs**: working days per step and clearance, and the employee handover window.
  - **Escalation**: thresholds and who is notified.
  - **Benefits and settlement**: PF/gratuity eligibility, minimum years, factor (O-3), basic ratio, notice shortfall day basis (O-6), tax rate.
  - **Delegation of Authority**: approval chain order, signing roles, "needs all", **alternates when a signer is absent**, and an optional **amount threshold** per lane (off by default).
  - **Templates**: wording of the acceptance letter, release letter, clearance certificate and experience certificate with placeholders (`{name}`, `{lwd}`, `{reference}`), used by the document downloads.
- **Pending confirmation panel**: the amber panel lists every value still marked pending (with its FRD issue), so the admin sees what HR and Finance still owe.
- **Alternates in the lanes**: when a role is marked absent, its alternate may sign the same step; the chain records "signed as alternate for X".

## Capabilities

### New Capabilities
- `exit-settings`: the System Admin screen, settings store, tabs, restore defaults, pending list, and the no-case-content rule.
- `delegation-of-authority`: configurable chain order, roles, alternates and optional amount thresholds applied by the approval lanes.
- `document-templates`: editable document wording with placeholders used by the closure documents.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Builds on role-desks-foundation (lanes) and approval-desk. -->

## Impact

- New: `data/exit-settings/` (store, defaults snapshot, validation), `routes/offboarding-management/exit-settings/`, `components/exit-settings/*`, `Role` `sysadmin`, sidebar item.
- Edit: `config.ts` consumers unchanged (values mutated in place at load); `lifecycle/lanes.ts` (`stepFor` honours alternates and thresholds), `documents.ts` (templates), `DeskLayout` (load settings), simulator role list.
- Out of scope: per-user permissions, versioned settings history, backend, changing clearance catalog rows.
