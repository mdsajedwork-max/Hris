## Why

The real HRIS application requires a 1:1 pixel-accurate shell replicating the enterprise UI shown in the reference screenshots (Dashboard, Attendance, Leave, TA/DA, and Dark Mode). Building this exact Left Sidebar navigation tree and Top Bar header establishes the real product shell, while keeping the design system component library cleanly separated at `/design-system`.

## What Changes

- **1:1 Left Sidebar Replication**:
  - 60px brand header with `[H]` mark (36×36px, rounded-10px, `#2563EB`) and bold uppercase "HRIS" wordmark.
  - 40px menu search box ("Search menus...") with magnifying glass icon in an inset rounded container.
  - Complete multi-level accordion navigation tree matching the screenshots:
    - `Dashboard` (top-level active indicator)
    - `Self Service` accordion parent:
      - `My Attendance`
      - `Meal Planner`
      - `Leave & Movement` (expandable sub-accordion: Apply for Leave, Apply for Movement)
      - `Requests`
      - `TA/DA` (expandable sub-accordion: Apply for TA/DA, My TA/DA List)
      - `Payslips` (expandable sub-accordion: Salary Payslip, PF Payslip)
      - `My Performance`
  - Pinned bottom user profile widget: circular avatar, bold "Md Sajed", blue uppercase `EMPLOYEE` pill, and `AVL - NL` subtitle.
- **1:1 Top Bar Header Replication**:
  - Hamburger menu button (`☰`) controlling responsive collapse.
  - Dynamic breadcrumb navigation matching screenshot patterns (`🏠 Dashboard › 📁 Activity › 📁 Attendance` with icons, chevrons, and active blue styling).
  - Sun/Moon light/dark toggle (amber sun $\leftrightarrow$ silver moon).
  - Favorite star toggle button (outline $\leftrightarrow$ filled amber).
  - Theme accent color picker dropdown (`[● Blue ⌄]`) with the 8 presets (Blue, Green, Purple, Red, Orange, Emerald, Cyan, Pink) dynamically updating `--primary` tokens.
- **Route & Layout Separation**:
  - The design system showcase is moved to `/design-system`.
  - The root `/` and real feature routes (`/attendance`, `/leave/apply`, `/tada/apply`) adopt the 1:1 replicated application shell with clean layout placeholder content.

## Capabilities

### New Capabilities
- `app-shell-layout`: Replicates the exact 1:1 Left Sidebar accordion menu and Top Bar header with dynamic breadcrumbs, theme toggle, and accent preset selector.

### Modified Capabilities
<!-- None -->

## Impact

- Enhances `src/lib/components/layout/` components: `Sidebar.svelte`, `Header.svelte`, `Breadcrumb.svelte`, `ThemeAccentPicker.svelte`.
- Moves the Design System showcase to its dedicated route at `src/routes/design-system/+page.svelte`.
- Configures placeholder views for real product routes at `src/routes/+page.svelte` (Dashboard), `src/routes/attendance/+page.svelte`, `src/routes/leave/apply/+page.svelte`, and `src/routes/tada/apply/+page.svelte`.
