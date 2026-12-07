## 1. URL State Sync

- [x] 1.1 Add URL query parameter sync for dossier state in `src/routes/offboarding/+page.svelte` — when `viewMode` is `'dossier'`, update URL to include `?dossier=<enroll>`; when returning to directory, clear the param. Verify by opening a dossier and checking the URL contains the enroll value.
- [x] 1.2 Handle initial load from URL — if `?dossier=<enroll>` is present on page load, set `viewMode` to `'dossier'` and `selectedEnroll` to the param value. Verify by loading `/offboarding?dossier=123` and confirming the dossier opens.
- [x] 1.3 Ensure browser back/forward buttons navigate between directory and dossier views correctly. Verify by opening a dossier, pressing browser back (returns to directory), then browser forward (reopens dossier).

## 2. Sticky Back Button

- [x] 2.1 Make the dossier workspace action bar sticky (top-0, z-index, solid background) in `src/routes/offboarding/+page.svelte`. Verify by scrolling through the dossier and confirming the action bar remains visible at the top.
- [x] 2.2 Ensure the existing "Return to Directory" button within the sticky bar is always accessible. Verify by scrolling to the middle of the dossier and confirming the button is clickable.
- [x] 2.3 Add `Esc` keyboard hint badge to the sticky back button. Verify by confirming the `<kbd>Esc</kbd>` hint is visible next to the button text.

## 3. Clickable Breadcrumb

- [x] 3.1 Replace the plain-text employee name in the offboarding page header breadcrumb with a clickable "Off boarding" link that returns to directory view. Verify by clicking the breadcrumb segment and confirming the directory appears.
- [x] 3.2 Ensure the breadcrumb shows the correct hierarchy: Dashboard > Off boarding (clickable) > [Employee Name] (plain text). Verify by opening a dossier and inspecting the breadcrumb.

## 4. Floating Action Button (FAB)

- [x] 4.1 Create a FAB component (48x48px circular, primary color, left-arrow icon, shadow) that is fixed to the bottom-right corner. Verify by opening a dossier and confirming the FAB is visible.
- [x] 4.2 Show FAB only when `viewMode === 'dossier'`; hide it in directory view. Verify by toggling between views and checking FAB visibility.
- [x] 4.3 Wire FAB click to return to directory view. Verify by clicking the FAB and confirming the directory appears.
- [x] 4.4 Ensure FAB does not overlap the Prev/Next case cycling controls at the bottom of the dossier. Verify by scrolling to the bottom of a dossier and checking FAB position.

## 5. Keyboard Shortcut

- [x] 5.1 Verify the existing Escape key handler returns from dossier to directory. Verify by opening a dossier and pressing Escape.
- [x] 5.2 Ensure Escape key hint is discoverable on the sticky back button (completed in task 2.3). Verify by confirming the hint is visible.

## 6. Integration & Polish

- [x] 6.1 Test all navigation methods together: sticky button, FAB, breadcrumb, browser back, and Esc key. Verify each method returns to directory from various scroll positions.
- [x] 6.2 Run `npm run check` to ensure no type errors. Verify the command completes successfully.
- [x] 6.3 Run `npm run build` to ensure production build succeeds. Verify the build completes without errors.
