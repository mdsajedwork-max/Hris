## 1. State

- [x] 1.1 Extend `Dispute` with `decisions` and `previousFinal`; add supervisor actions and `resolveDispute` to the store with report/stage guards; verify `npm run check` passes.
- [x] 1.2 Add `src/lib/appraisal/status.ts` with `teamStatus()`; verify each seeded report maps to the expected status at Topic Review, Self-Rating and Supervisor Rating.

## 2. Team Appraisals UI

- [x] 2.1 Team list with status chips and actions in `/appraisal/team`, plus the no-team state; verify for Tanvir (3 reports) and Nusrat (none).
- [x] 2.2 Side-by-side rating view (`?emp=`) reusing `RatingInput`, comment rule, gap highlight, overall remark, confirm and lock; verify the 100%-without-comment block and a 30-pt gap highlight.
- [x] 2.3 Concern resolution view (update with reason / keep with explanation); verify keep-without-explanation is blocked and resolving recalculates the score.
- [x] 2.4 Team results (score + grade per report) from Result Published; verify values match `finalScore`.
- [x] 2.5 Show "Previous → New" score in `ResultCard.svelte` after a resolved concern; verify as the employee.

## 3. Verification

- [x] 3.1 Run `npm run check` and verify 0 errors.
- [x] 3.2 As Tanvir, rate Nusrat in Supervisor Rating; as Nusrat, raise a concern; as Tanvir, resolve it; as Nusrat, verify the updated result. (Tanvir's own supervisor rating is seeded as already submitted, so the round trip uses his report.)
