## Why

The tracker's Activity section is a plain dotted-line list of sentences. Everything else in the self-exit module uses merged bordered grids, large faint numerals, text-plus-mark statuses and thin accent rules, so Activity looks generic next to it. It should read as part of the same design and make recent events easy to scan.

## What Changes

- Redesign `Timeline` (Activity) as a merged, bordered block with rounded outer corners and hairline row dividers, matching the journey and clearance grids.
- Group events by day with quiet day labels ("Today", "Yesterday", then a date).
- Each row has three parts: a time column in the large faint numeral style, a small Hugeicons glyph by event kind (step, comment, fix, reply), and the event title with a muted "who" line.
- Unread rows get a thin primary left rule and bolder text instead of a dot; fix requests get an amber left rule; no pill chips.
- Show the latest events first with a "Show earlier activity" control that expands the rest, so long histories stay compact.
- Entry motion: new events ease in at the top (respecting reduced motion).
- Content, data and store are unchanged; only presentation changes.

## Capabilities

### New Capabilities
- `tracker-activity`: Presentation of the request activity feed: grouping, row layout, unread and fix emphasis, expansion and motion.

### Modified Capabilities

## Impact

- Edit: `src/lib/components/self-exit/Timeline.svelte` (markup and styles only)
- Reuses `exitRequest` events, `@hugeicons/svelte` icons and theme tokens; no new dependencies and no data changes.
