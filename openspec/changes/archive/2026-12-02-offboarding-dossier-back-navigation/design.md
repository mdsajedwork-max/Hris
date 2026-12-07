## Context

The offboarding module uses a client-side `viewMode` state (`'directory' | 'dossier'`) to toggle between the separation directory table and the individual employee dossier workspace. This state is not reflected in the URL, so browser navigation (back/forward) does not work. The existing back buttons are inline at the top and bottom of a very tall dossier view, making them easy to lose during scrolling. The breadcrumb in the page header renders the employee name as plain text, not a clickable link. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Provide multiple always-accessible ways to return from dossier to directory (sticky button, FAB, breadcrumb, browser back, Esc key)
- Sync dossier state to URL for browser navigation support
- Maintain consistency with existing design system tokens (colors, rounded corners, shadows)
- Minimal code changes — no architectural restructure

**Non-Goals:**
- Converting the dossier to a dedicated route (`/offboarding/:enroll`) — that is a larger refactor
- Adding animations/transitions between views (can be a follow-up)
- Mobile-specific responsive behavior changes (existing responsive patterns should be followed)

## Decisions

### Decision 1: Sticky back button placement

**Choice:** Place the sticky back button in the dossier workspace action bar area, positioned `sticky` at the top of the dossier content with a high z-index.

**Rationale:** The dossier workspace already has an action bar at the top. Making it sticky ensures the back button (and other action controls) remain visible without introducing a new floating element that could overlap content.

**Alternatives considered:**
- Fixed position overlay — could overlap clearance matrix content
- Separate floating header — redundant with existing action bar

### Decision 2: URL query parameter sync

**Choice:** Use SvelteKit's `$app/state` `page.url` and `goto()` to sync `viewMode` and `selectedEnroll` to a `?dossier=<enroll>` query parameter.

**Rationale:** SvelteKit provides built-in `goto()` with `replaceState` and `keepFocus` options. Using `goto()` with the `dossier` param means the browser history stack naturally supports back/forward. When the param is absent, the view defaults to `'directory'`.

**Alternatives considered:**
- `history.pushState` manually — bypasses SvelteKit's navigation, loses `keepFocus` and other features
- Hash-based routing (`#dossier=<enroll>`) — less clean, not idiomatic for SvelteKit
- Store-based state only (no URL) — does not solve browser back button

### Decision 3: Breadcrumb click handler

**Choice:** Pass a callback from the offboarding page to the `Breadcrumb` component (or render a custom breadcrumb in the page header) that sets `viewMode = 'directory'` when the "Off boarding" segment is clicked.

**Rationale:** The existing `Breadcrumb.svelte` is route-based and does not know about `viewMode`. Rather than coupling it to offboarding state, the offboarding page header should render its own breadcrumb with a clickable parent segment. This keeps the layout component generic.

**Alternatives considered:**
- Modify `Breadcrumb.svelte` to accept optional click handlers — couples a generic component to offboarding
- Use the global header breadcrumb — it is route-based and cannot reflect `viewMode`

### Decision 4: Floating action button (FAB)

**Choice:** A fixed-position circular button (48x48px) in the bottom-right corner with a left-arrow icon, using the primary color and shadow tokens from the design system.

**Rationale:** FABs are a well-established pattern for primary actions. A back/return FAB provides a muscle-memory target that is always in the same screen position. It complements the sticky top button by covering the case where the user has scrolled to the middle of the dossier.

**Alternatives considered:**
- Only sticky button (no FAB) — less discoverable when scrolled to middle
- Only FAB (no sticky button) — loses the contextual action bar

### Decision 5: Escape key handling

**Choice:** Keep the existing `handleKeyDown` function that already handles `Escape` → `viewMode = 'directory'`. No changes needed.

**Rationale:** This already works. The improvement is making it more discoverable by showing the `Esc` hint on the sticky back button.

## Risks / Trade-offs

- **[Sticky button overlaps content]** → Ensure the sticky bar has a solid background and appropriate z-index (z-30 or higher) so content scrolls beneath it cleanly.
- **[URL sync causes unnecessary re-renders]** → Use `goto()` with `replaceState: true` when syncing from state changes to avoid polluting history; only use full `goto()` when the user explicitly navigates.
- **[FAB overlaps settlement action buttons]** → Position FAB at bottom-right with sufficient margin (16px) and ensure it does not block the Prev/Next case cycling controls at the bottom of the dossier.
- **[Breadcrumb change affects other pages]** → The custom breadcrumb is scoped to the offboarding page header only; the global `Breadcrumb.svelte` in the layout shell is not modified.
