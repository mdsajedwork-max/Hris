## Why

The Mine tab of the MDP page is a list of cards, but a person has one MDP per cycle, so it shows one small card and a button while everything useful (the categories, the limits, what was picked, what changed) sits behind a click. The page feels empty and the button looks like the whole point.

## What Changes

- Replace the card list on **Mine** with a summary of the person's current MDP, built only from data that already exists:
  - a header strip: cycle, status, days left, and the one action (Start MDP / Continue / Print);
  - one row per category (Soft Skills, IT Skills, Physio, Functional when mapped): chosen count against the allowed range, the chosen trainings, and "pick N more" when short; each row opens the editor;
  - a "Since you last opened it" line, only when there are decision notices (returned, approved, rejected);
  - an "Earlier" list of previous cycles' MDPs with status and Print, only when there are any.
- Before the MDP is started, show the same strip with Start MDP and the category rows with their limits.
- When the person cannot start (no cycle, not yet open, closed, not eligible, no level), show only the one message line.
- No filler: nothing is shown that has no data.
- The "Your MDP" counters panel inside the editor stays as it is.

## Capabilities

### New Capabilities
- `ld-mdp-mine`: the Mine tab content: current-MDP summary, states, notices and earlier MDPs.

### Modified Capabilities
<!-- No main specs exist yet; the Mine tab's earlier behaviour lives in the unarchived merge-mdp-menu change (ld-mdp-page), which this refines. -->

## Impact

- `src/routes/learning-development/learn/mdp/+page.svelte`: Mine grid replaced; Start button moves into the strip.
- A small `MineSummary.svelte` component under `src/lib/components/learning-development/mdp/`.
- No store, data, Team tab or editor changes.
