## 1. Component

- [x] 1.1 Create `Leaderboard.svelte` (props: rows, meId, course id) with the podium for ranks 1-3 (order 2nd, 1st, 3rd, flat gold/silver/bronze tints, initials avatars) and the collapse-to-list behaviour for fewer than three learners
- [x] 1.2 Add the ranked list rows: rank, initials avatar, name with department, thin score bar, score; highlight and label the "You" row
- [x] 1.3 Add the pinned "You" footer row (rank, score, gap to next rank) when the learner is outside the top 10

## 2. Micro-interactions

- [x] 2.1 Entrance: staggered podium rise, score count-up and bar fill once on scroll into view
- [x] 2.2 Hover/focus: row lift plus tooltip with department, completion date and gap to the learner above
- [x] 2.3 Course switch: keyed rows with `animate:flip` and fade; one-time shimmer on the #1 avatar
- [x] 2.4 Reduced-motion fallback, keyboard focus states and dark-mode tints; empty-state message

## 3. Integrate

- [x] 3.1 In `achievements/+page.svelte`, replace the leaderboard list with `<Leaderboard>` (keep the Course picker in the tabs row and the explanatory ranking note)

## 4. Verify

- [ ] 4.1 Run `npm run check` and ask the user to look at the leaderboard (podium, list, "You" row below the top 10, course switch, small boards)
