## Context

`learn/mdp` (147 lines) and `learn/team` (218 lines) each render a `DeskShell` with their own title, hero stats and side panel (`panelTitle`, `panel` snippet). `learn/courses` already uses `DeskShell` with a `tabs` snippet and `mainTab` pills. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** one page, two tabs in the courses style, no side panel, old links still work.
**Non-Goals:** changing MDP logic, stores, approval rules, or the MDP and review views.

## Decisions

- **Tabs on the existing mdp route.** `?tab=team` selects Team; absent means Mine. Matches how courses uses `?tab=`. Alternative: nested routes, rejected as heavier for two views.
- **Move, don't rewrite.** Team's grid and snippets move into components or snippets used by the mdp page; the logic stays. Hero title is "MDP", and stats follow the tab (as courses does).
- **Drop the panel.** Remove `panelTitle`, `panelSub`, `panelFooter` and `panel` from both. Gate messages from the Mine panel become a plain `<p>` in the grid. The Team reminders and after-training items lose their panel; the Reminders and Escalated stats and the delivery block still show them.
- **Redirect.** `learn/team/+page.ts` redirects to `learn/mdp?tab=team`, forwarding `case` and `cycle`.
- **Case ownership.** On `?case=<id>` the tab is Mine if the MDP is the person's own, else Team.

## Risks / Trade-offs

- Team reminders were prominent in the panel → stats keep the counts; accepted by the user.
- Two pages' `?case` handling must not collide → resolve the tab from the MDP's owner before rendering.
- Stale links in guide text and banners → update them in the same change.
