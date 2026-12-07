## Context

The offboarding dossier action bar was made sticky in the `offboarding-dossier-back-navigation` change. It currently has `sticky top-[60px] z-30` with `rounded-xl border border-border-default/90 bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-4`. When stuck at the top, it retains its card-like appearance which looks disconnected from the page header above it. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Detect when the sticky bar reaches the top of the viewport using Intersection Observer
- Collapse the bar to a full-width strip (no rounded corners, no side padding, no shadow) when stuck
- Keep inner content constrained to a centered max-width container
- Animate the transition smoothly over 200ms
- Preserve a bottom border when stuck for visual separation

**Non-Goals:**
- Changing the bar's height or inner layout
- Modifying the global header or other sticky elements
- Mobile-specific responsive behavior changes

## Decisions

### Decision 1: Intersection Observer with sentinel element

**Choice:** Place a 1px sentinel div just above the sticky bar. Use `IntersectionObserver` on the sentinel with `rootMargin: '-60px 0px 0px 0px'` (matching the 60px header height). When the sentinel is not intersecting, the bar is stuck.

**Rationale:** Intersection Observer is performant — it only fires on state change, not every scroll frame. The sentinel approach is the standard pattern for detecting sticky state. Using `rootMargin` to offset by the header height ensures the sentinel triggers at exactly the right moment.

**Alternatives considered:**
- Scroll listener with `getBoundingClientRect()` — fires every frame, needs rAF throttling
- CSS `position: sticky` + `:has()` — no reliable CSS-only way to detect stuck state
- `animation-timeline: scroll()` — limited browser support

### Decision 2: Conditional classes driven by `stuck` state

**Choice:** Use a `stuck` boolean state variable. Apply conditional Tailwind classes:
- Normal: `rounded-xl border border-border-default/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-4`
- Stuck: `rounded-none border-0 border-b border-border-default/90 shadow-none px-0`

The inner content wrapper gets `max-w-[1400px] mx-auto px-4` when stuck to constrain content.

**Rationale:** Svelte's reactive `$state` with conditional classes is clean and idiomatic. The transition is handled by CSS `transition-all duration-200` on the bar element.

**Alternatives considered:**
- CSS-only with `:has()` and scroll-driven animations — not widely supported
- Separate stuck/normal components — unnecessary complexity

### Decision 3: Content constraint with inner wrapper

**Choice:** Wrap the bar's inner content in a div with `max-w-[1400px] mx-auto px-4` that only applies when stuck. The outer bar div handles the full-width background and border.

**Rationale:** This separates the full-width visual element (background, border) from the content layout. The max-width matches common container patterns in the app. On normal (non-stuck) states, the inner wrapper has no max-width constraint since the card appearance handles that.

**Alternatives considered:**
- Always constrain content — would change the normal card appearance
- Use a fixed max-width value — less flexible than a responsive container

### Decision 4: Transition timing

**Choice:** `transition-all duration-200 ease-in-out` on the bar element.

**Rationale:** 200ms is fast enough to feel responsive but slow enough to be perceptible. `ease-in-out` provides smooth acceleration/deceleration. `transition-all` covers all changing properties (border-radius, padding, border, shadow).

**Alternatives considered:**
- `duration-150` — too fast, feels abrupt
- `duration-300` — too slow, feels laggy
- Only transitioning specific properties — `transition-all` is simpler and the performance difference is negligible for this small element

## Risks / Trade-offs

- **[Intersection Observer not available]** → All modern browsers support IO. No fallback needed for this project's target browsers.
- **[Sentinel element affects layout]** → The sentinel is `h-0` (zero height) and `absolute` positioned, so it does not affect document flow.
- **[Transition causes layout shift]** → The bar's height does not change between states (padding is removed but content stays the same height), so no layout shift occurs.
- **[Content constraint width]** → `max-w-[1400px]` is chosen to match the app's content width. If the app uses a different container width, this should be adjusted to match.
