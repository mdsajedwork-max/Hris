## Why

Who gets into which course or training is spread over three Manage pages: Invitations (batches sent), Responses (RSVPs, requests to join, for more time, for another attempt) and Participants (who is in what). Admins also cannot invite one person to a course outside its audience from these pages; that sits behind a course's Add people button. One Enrollment page should hold it all.

## What Changes

- New **Enrollment** page in Manage with three tabs (Learn-style tabs): **Requests** (default) · **Invitations** · **Participants**.
- **Requests**: today's Responses inbox: Waiting / Decided filter, search, kind filter (Join, More time, Another attempt, RSVP), Approve / Reject with reason, as today.
- **Invitations**: today's sent batches with started / not started and Remind, as today.
- **Participants**: today's Participants view, as today.
- **+ Invite people** (page header): a pop-up to pick a published course or training, any people (by name or department, in its audience or not), and send. They are enrolled (`addPeople`) and an invitation batch is recorded, so they show in Invitations.
- The left "Needs attention" panels of the three pages are not carried over.
- Menu: **Invitations**, **Responses** and **Participants** leave Manage; **Enrollment** takes their place. `/invitations`, `/responses` and `/participants` redirect to the matching tab, keeping their query (e.g. `?batch=`, `?training=`).

## Capabilities

### New Capabilities
- `ld-enrollment-page`: requests, invitations, participants and custom invitations in one Manage page.

### Modified Capabilities

## Impact

- New `routes/learning-development/enrollment/+page.svelte`; the three pages' bodies move into tab components (`enrollment/RequestsTab`, `InvitationsTab`, `ParticipantsTab`) mostly unchanged; new `InviteModal`; the three old routes become `+page.ts` redirects; `menu.ts`; the 3 links elsewhere that point at the old pages.
- Reuses `trainingStore.addPeople`, the invitations batch record and `requestStore` decisions; no new data.
