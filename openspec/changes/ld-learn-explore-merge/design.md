## Context

`learn/library/+page.svelte` holds three unrelated tabs (materials, notices, FAQ) and all their markup inline. `learn/courses/+page.svelte` already has the `courses | trainings | browse` tab switch read from `?tab=`, sub-pills (`pill()`), search and the `Modal` used for Request to join. Stores and rules needed are already there: `libraryStore` + `inAudience`, `engagementStore` (favorites, faqs, circulars) + `circularsFor`. Redirects follow the `needs/+page.ts` pattern (`redirect(307, …)` in `load`).

## Goals / Non-Goals

**Goals:** move markup, not logic; reuse existing stores, rules, `pill`, `Modal`, `CellGrid`; keep every old address working.

**Non-Goals:** no change to DeskShell, hero stats or the amber panel layout (that is the next simplification pass); no store, seed or admin changes; no change to the Courses and Trainings tabs.

## Decisions

- **Explore = Browse + Materials with a `view` sub-pill.** `?tab=explore` defaults to Courses; `&view=materials` shows materials. `browse` is accepted as an alias of `explore`. Alternative (one mixed grid of courses and materials) rejected: request-to-join and open-material are different actions and would confuse the cards.
- **Notices and FAQ open as modals driven by the URL** (`?show=notices`, `?show=help`) on the courses page. A URL keeps the dashboard Read action and the old-address redirect working without new routes. Alternative (separate `learn/notices` route) rejected: it would bring back a menu-less page with its own DeskShell frame.
- **Extract the library card, item modal, notices list and FAQ list into components** under `src/lib/components/learning-development/learn/` (`MaterialCell`, `MaterialModal`, `NoticeList`, `FaqList`), copied from the library page so the courses page doesn't grow by ~150 lines.
- **No amber panel on Courses & Trainings**: the page drops the side panel on every tab and the content takes the full width. `DeskShell.panelTitle` becomes optional; omitting it (with no item summary) renders no panel, so other desks are unaffected. Explore stats show "Courses to join", "Materials", "Favorites". New notices (last 14 days) show as "N new" on the Notices link and are marked New in the list.
- **Dashboard notices**: add `circularsFor(person, …)` filtered to 14 days into the Needs-you panel before course actions, reusing `ICON.notice`; action links to `courses?show=notices`.
- **Redirect** `learn/library/+page.ts`: `notices` → `courses?show=notices`, `faq` → `courses?show=help`, else `courses?tab=explore&view=materials`. Delete `learn/library/+page.svelte`.

## Risks / Trade-offs

- [Dashboard panel gets one more source] → capped at 5 notices; the panel simplification pass can regroup it later.
- [Explore count mixes courses and materials] → the sub-pills show each count separately.
- [Guide/demo steps pointing at the library page] → none found (`grep learn/library` only hits menu and a seed circular link, which the redirect covers).

## Migration Plan

Front-end only; old links redirect. Rollback = restore the library page and menu item.
