## 1. Implementation

- [x] 1.1 In `src/routes/offboarding/+page.svelte`, change the stuck branch of the content wrapper class to `px-[34px] w-full` (no `max-w`/`mx-auto`); verify the class string no longer contains `max-w-[1400px]`.

## 2. Verification

- [x] 2.1 Run `npm run check` and verify 0 errors.
- [ ] 2.2 In the dossier view on a wide screen, scroll until the bar sticks and verify the left button and right controls stay aligned with the card content edges, with no horizontal shift on transition.
