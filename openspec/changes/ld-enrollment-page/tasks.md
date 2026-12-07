## 1. Page and tabs

- [x] 1.1 Move the bodies of `responses`, `invitations` and `participants` pages into `enrollment/RequestsTab.svelte`, `InvitationsTab.svelte`, `ParticipantsTab.svelte` (side panels dropped, logic unchanged); verify with `npm run check`
- [x] 1.2 Add `enrollment/+page.svelte`: hero, Learn-style tabs (Requests default, counts) via `?tab=`; verify with `npm run check`

## 2. Invite people

- [x] 2.1 `InviteModal.svelte`: published course/training select, people picker (name/department chips), Send → `trainingStore.addPeople` plus an invitation batch; disabled when nobody new; verify with `npm run check`

## 3. Menu and redirects

- [x] 3.1 Replace the three menu items with Enrollment; turn the three old routes into `+page.ts` redirects keeping their query; update the 3 links pointing at them; verify with `npm run check`

## 4. Verify

- [ ] 4.1 `npm run check` clean; ask the user to test each tab, approving a request, a custom invitation, and the old links
