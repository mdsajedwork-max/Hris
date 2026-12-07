# Tasks: Refine Sidebar Menu Item Corner Radius to 8px

## 1. Sidebar Corner Radius Updates

- [x] 1.1 Update top-level navigation rows (`Dashboard` link and `Self Service` accordion button) in `src/lib/components/layout/Sidebar.svelte` from `rounded-xl` to `rounded-lg` (8px) and verify classes.
- [x] 1.2 Update secondary submenu rows (`My Attendance`, `Meal Planner`, `Leave & Movement`, `Requests`, `TA/DA`, `Payslips`, `My Performance`) in `src/lib/components/layout/Sidebar.svelte` from `rounded-xl` to `rounded-lg` (8px) and verify classes.
- [x] 1.3 Update tertiary leaf action rows (`Apply for Leave`, `Apply for Movement`, `Apply for TA/DA`, `My TA/DA List`, `Salary Payslip`, `PF Payslip`) in `src/lib/components/layout/Sidebar.svelte` from `rounded-xl` to `rounded-lg` (8px) and verify classes.

## 2. Validation & Visual Inspection

- [x] 2.1 Run `npm run check` and verify zero Svelte/TypeScript diagnostics or errors.
- [x] 2.2 Inspect the live sidebar navigation in the browser at `http://localhost:5173/leave/apply` and verify all active, hover, and collapsed states display crisp 8px rounded corners matching the design reference.
