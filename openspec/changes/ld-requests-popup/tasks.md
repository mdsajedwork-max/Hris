## 1. Requests pop-up

- [x] 1.1 Move the request list (items, status, `RequestCell`, My MDP pointer) from `learn/requests/+page.svelte` into a `?show=requests` pop-up on Courses & Trainings, with a Requests link (waiting count) beside Notices and Help; verify with `npm run check`

## 2. Menu and redirect

- [x] 2.1 Remove `learn/requests` from `menu.ts`; replace the page with a `+page.ts` redirect to `courses?show=requests`; verify with `npm run check`

## 3. Verify

- [ ] 3.1 `npm run check` clean, then ask the user to test the Requests link, the pop-up, and the old link
