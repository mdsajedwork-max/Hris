## 1. 1:1 Left Sidebar Navigation & User Profile Widget

- [x] 1.1 Implement multi-level accordion tree in `Sidebar.svelte` supporting `Dashboard` and expandable `Self Service` submenus (`My Attendance`, `Meal Planner`, `Leave & Movement`, `Requests`, `TA/DA`, `Payslips`, `My Performance`); verify active route styling and chevron rotation.
- [x] 1.2 Implement search filtering in `Sidebar.svelte` for "Search menus..." with real-time matching; verify query filtering.
- [x] 1.3 Implement pinned bottom user card with avatar, "Md Sajed", blue uppercase `EMPLOYEE` pill, and `AVL - NL` subtitle; verify visual parity with screenshots.

## 2. 1:1 Top Bar Header, Breadcrumbs & Accent Controls

- [x] 2.1 Implement `Breadcrumb.svelte` supporting `🏠 Dashboard › 📁 [Section] › 📁 [Page]` with home and folder icons and active blue page highlight; verify dynamic path mapping.
- [x] 2.2 Implement `ThemeAccentPicker.svelte` dropdown supporting the 8 design system presets (Blue, Green, Purple, Red, Orange, Emerald, Cyan, Pink) updating `--primary` tokens in `src/lib/stores/theme.svelte.ts`; verify accent color switching.
- [x] 2.3 Integrate hamburger collapse toggle, favorites star button, sun/moon switcher, and accent picker into `Header.svelte`; verify all header controls.

## 3. Route Separation & Feature Shells

- [x] 3.1 Migrate component library showcase to `src/routes/design-system/+page.svelte` so it remains completely accessible as a dedicated library.
- [x] 3.2 Implement root application dashboard shell on `src/routes/+page.svelte` and placeholder routes (`/attendance`, `/leave/apply`, `/tada/apply`) wrapped with the new 1:1 layout; verify route transitions and breadcrumb synchronization.

## 4. Visual Verification

- [x] 4.1 Verify 1:1 parity with screenshots in both light and dark mode in the running browser dev server.
