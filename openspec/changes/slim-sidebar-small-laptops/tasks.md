## 1. Width

- [x] 1.1 In `Sidebar.svelte`, change the expanded width to `w-[240px] xl:w-[256px] 2xl:w-[268px]` (collapsed `w-[72px]` unchanged)

## 2. Spacing and labels

- [x] 2.1 Reduce the brand block padding to `px-4 xl:px-5` and top-level nav row padding to `px-2.5 xl:px-3`; set top-level labels to `text-[13px] xl:text-sm`
- [x] 2.2 Add `truncate` (with `min-w-0` parents) and `title` tooltips to top-level and sub-item labels as an overflow fallback

## 3. Verify

- [ ] 3.1 Run `npm run check` and ask the user to look at the sidebar at about 1024px, 1280px and 1536px (long labels, group chevrons, count badge, collapse toggle)
