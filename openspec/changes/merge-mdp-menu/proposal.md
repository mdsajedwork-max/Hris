## Why

The Learn menu has two MDP items, My MDP and Team MDPs (supervisors only). They are one subject seen from two sides, and each has its own "What to do" side panel that repeats what the page already shows. One MDP item in the Courses & Trainings style is simpler.

## What Changes

- Replace the **My MDP** and **Team MDPs** menu items with one item, **MDP**, at `/learning-development/learn/mdp`.
- The page has two pill tabs in the Courses & Trainings style: **Mine** (today's My MDP) and **Team** (today's Team MDPs), the Team tab with its waiting count. The Team tab shows only to supervisors and heads.
- Remove the "What to do" / "Needs you" side panel from both tabs; content takes the full width. The "no cycle open", "not part of this cycle" and similar notices show as plain messages in the Mine tab body.
- `/learning-development/learn/team` redirects to `learn/mdp?tab=team`; `?case=<id>` and `?cycle=` links keep working.
- Update in-app links, the dashboard "Needs you" link and the guide steps that name the old pages.

## Capabilities

### New Capabilities
- `ld-mdp-page`: the merged MDP page: menu item, Mine and Team tabs, no side panel, and the redirect from the old Team MDPs address.

### Modified Capabilities
<!-- No main specs exist under openspec/specs yet; earlier behaviour lives in unarchived changes and is superseded by ld-mdp-page. -->

## Impact

- `src/lib/data/learning-development/menu.ts`: one item instead of two.
- `src/routes/learning-development/learn/mdp/+page.svelte`: tabs, Team content moved in, panel removed.
- `src/routes/learning-development/learn/team/`: page replaced by a redirect.
- Links and guide text in `learn/+page.svelte`, `TnaBanner.svelte`, `guide/steps.ts`.
- No store, data or admin changes.
