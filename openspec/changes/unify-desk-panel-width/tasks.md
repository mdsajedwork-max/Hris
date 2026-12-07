## 1. Shared token

- [x] 1.1 In `src/lib/styles/tokens.css`, add `--desk-panel-w` (240px, 288px from 1280px, 320px from 1536px)

## 2. Replace the hard-coded widths

- [x] 2.1 In `DeskShell.svelte`, replace the stepped `lg/xl/2xl` grid classes with `lg:grid-cols-[var(--desk-panel-w)_1fr]`
- [x] 2.2 In `AppraisalShell.svelte` and `TrackerBody.svelte`, replace `grid-cols-[320px_1fr]` with `grid-cols-[var(--desk-panel-w)_1fr]` (keep the `2xl:` prefix for the wide Appraisal variant)
- [x] 2.3 In the L&D route pages (certificates, course-management, create-plan-training and its create page, invitations, knowledge-library, needs, overview, participants, responses), make the same replacement
- [x] 2.4 In the offboarding route pages (exit-desk create, exit-settings, self-exit-process and its apply page), make the same replacement
- [x] 2.5 Search the project for `grid-cols-[320px` and confirm no panel layout still hard-codes the width

## 3. Verify

- [ ] 3.1 Run `npm run check` and ask the user to look at L&D Overview ("Needs attention"), one offboarding page, Appraisal and a DeskShell page at about 1024px, 1280px and 1536px
