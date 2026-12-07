## 1. Extract learner components

- [x] 1.1 Move the library item card (image, title, category, favorite star) into `learn/MaterialCell.svelte` and the item view modal (description, Open link/file) into `learn/MaterialModal.svelte`; verify with `npm run check`
- [x] 1.2 Move the notices list (All / Circulars pills, notice cards) into `learn/NoticeList.svelte` and the FAQ accordion into `learn/FaqList.svelte`; verify with `npm run check`

## 2. Courses & Trainings: Explore, Notices, Help

- [x] 2.1 Rename the Browse tab to Explore (`?tab=explore`, `browse` kept as alias) with Courses / Materials sub-pills (`&view=materials`) and counts; Materials uses `libraryStore` + `inAudience`, search and All/Favorites; verify `?tab=browse` and `?tab=explore&view=materials` render via `npm run check` and user test
- [x] 2.2 On the Explore tab set the hero stats (Courses to join, Materials, Favorites) and the amber panel to new notices (last 14 days, Read → `?show=notices`); verify with `npm run check`
- [x] 2.3 Add Notices (with count) and Help links to the page header that open `NoticeList` / `FaqList` in a `Modal` driven by `?show=notices` / `?show=help`; verify closing the modal clears the param

## 3. Dashboard, menu, redirect

- [x] 3.1 Add new notices (last 14 days, max 5, newest first) to the Dashboard Needs-you panel with Read → `courses?show=notices`; verify with `npm run check`
- [x] 3.2 Remove the `learn/library` item from `menu.ts`; verify the Learn menu no longer lists Library
- [x] 3.3 Replace `learn/library/+page.svelte` with `+page.ts` redirecting (`tab=notices` → `courses?show=notices`, `tab=faq` → `courses?show=help`, else `courses?tab=explore&view=materials`); verify with `npm run check`

## 4. Verify

- [ ] 4.1 Run `npm run check` clean, then ask the user to test: menu, Explore both views, favorites persisting, notices on dashboard and in the modal, Help, old `/learn/library` links, admin Manage → Library unchanged
