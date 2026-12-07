Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 SLA per cycle (design 1), the Escalated filter and `reload` (design 2). Verify with self-check asserts:
  - reminder and escalation follow the cycle's days;
  - reminder ≥ escalation is refused;
  - the Escalated filter lists only past-escalation Pending Supervisor MDPs.
- [x] 1.2 Add `tna/notices.ts` (design 4) and `markSeen`. Verify with self-check asserts:
  - the banner is urgent at 7, 3 and 1 days and hidden once submitted;
  - decision notices count approvals and rejections since `seenAt`, and clear after `markSeen`;
  - the enrolment notice shows within 7 days and not after;
  - deferred lines of the last closed cycle are suggested, and only offerings still open are addable.
- [x] 1.3 Batch trainer and venue (design 5). Verify with self-check asserts that they are saved on add and update and carried into the create-page prefill helper.

## 2. UI

- [x] 2.1 CycleEditor SLA fields; MdpsTab Escalated and Reload; the Team page cycle dropdown (design 1–3). Verify `npm run check` passes.
- [x] 2.2 The Learn layout banner, dashboard decision and enrolment notices, and MdpView's Deferred last cycle (design 4, 6). Verify `npm run check` passes.
- [x] 2.3 BatchEditor trainer and venue, the CourseBatches and calendar display, and the create-page prefill (design 5). Verify `npm run check` passes.

## 3. Guide

- [x] 3.1 Guide steps and markers (design 7) in English and Bangla. Verify with self-check asserts that every new step has both languages and that the guide's actions chain still ends Completed.

## 4. Checks

- [x] 4.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 4.2 Browser check by the user:
  - change the cycle's SLA days;
  - filter Escalated, and use Reload;
  - Team MDPs after close;
  - the banner and countdown;
  - decision notices;
  - a batch with trainer and venue flowing into Create training;
  - the deferred suggestion in a new cycle;
  - the new guide steps.
