## Context

The needs page imports shared data also used by the Create Plan page (`resolveNeed`, `suggestedNeeds`) and by selfcheck (`tna/*`).

## Decisions

- Page becomes a single `PageHero` with title "Training Needs" (assumed: title only, not fully blank).
- Delete only page-local code (`TnaCatalog.svelte`). Shared data stays to avoid breaking Create Plan; pruning it is a separate change.
- OpenSpec cleanup: delete `ld-tna-master-data` entirely; in `ld-needs-and-responses` delete `specs/ld-training-needs/` and strip needs-only parts from proposal/design/tasks, keeping `ld-responses`.

## Risks / Trade-offs

- Unused exports may remain in `requests/needs.ts` → acceptable; still used elsewhere.
