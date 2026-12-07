## Context

See `proposal.md` for motivation. The project is a greenfield SvelteKit application requiring an implementation of the atomic specification in `hris-design-system.md`. The design system requires strict token adherence, light and dark mode parity, and modular component isolation using Svelte 5 and raw Tailwind CSS.

## Goals / Non-Goals

**Goals:**
- Provide a clean, modular folder architecture separating UI primitives (`src/lib/components/ui/`), layout components (`src/lib/components/layout/`), and tokens (`src/lib/styles/`).
- Map all tokens from `hris-design-system.md` into CSS custom properties and Tailwind utility classes.
- Implement 100% custom, lightweight Svelte 5 components (using Runes: `$props()`, `$state()`) without third-party component libraries.
- Implement an accessible theme switching mechanism (Light/Dark) that dynamically applies token updates across the DOM.
- Deliver an interactive showcase view (`/` or `/showcase`) displaying all components in all interaction states (default, hover, focus, disabled, active).

**Non-Goals:**
- Backend API endpoints, databases, or authentication logic.
- Complex domain state machines or final settlement payroll calculations (deferred to subsequent feature changes).

## Decisions

### Decision 1: Svelte 5 Runes for Component Architecture
- **Choice**: Use Svelte 5's native Runes (`$props()`, `$state()`, `$derived()`) with TypeScript.
- **Rationale**: Provides modern type-safe component contracts, zero-boilerplate event dispatching, and clean reactive state encapsulation without legacy Svelte 3/4 stores or `let:` slots.
- **Alternatives considered**: Svelte 4 with legacy writable stores (rejected as legacy given Svelte 5 is the modern baseline).

### Decision 2: Raw Tailwind CSS backed by CSS Custom Properties
- **Choice**: Define all brand, surface, text, border, and semantic status colors as CSS variables in `src/lib/styles/tokens.css`, and map them in Tailwind configuration (`colors: { surface: 'var(--bg-surface)', ... }`).
- **Rationale**: Eliminates the need to duplicate `dark:` prefixes across every component. Toggling `.dark` on `<html>` automatically flips all surfaces and text cleanly.
- **Alternatives considered**: Hardcoding hex codes in Tailwind classes (rejected because it prevents dynamic theming) or adopting Bits UI/shadcn-svelte (rejected per user requirement for 100% custom raw Tailwind).

### Decision 3: Reactive Theme Management in Svelte 5
- **Choice**: Encapsulate theme state in a singleton class or rune module (`src/lib/stores/theme.svelte.ts`) with `localStorage` persistence and system-preference detection.
- **Rationale**: Simple, self-contained, and reactive throughout the component tree.

### Decision 4: Modular Folder Layout
```
src/
├── lib/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.svelte
│   │   │   ├── Sidebar.svelte
│   │   │   ├── Header.svelte
│   │   │   └── ThemeToggle.svelte
│   │   └── ui/
│   │       ├── Button.svelte
│   │       ├── Badge.svelte
│   │       ├── Input.svelte
│   │       ├── Select.svelte
│   │       ├── Card.svelte
│   │       ├── Table.svelte
│   │       └── Modal.svelte
│   ├── styles/
│   │   ├── tokens.css
│   │   └── app.css
│   └── stores/
│       └── theme.svelte.ts
└── routes/
    ├── +layout.svelte
    └── +page.svelte (Design System Showcase)
```

## Risks / Trade-offs

- **[Accessibility of Custom Primitives]** → Without headless libraries (like Bits UI / Melt UI), custom modals and dropdowns must explicitly handle keyboard events (Escape, Tab focus trapping) and ARIA attributes (`aria-modal`, `role="dialog"`).
- **[Font Rendering & Cross-browser Drift]** → Ensure typography matches Inter / system font stacks with explicit letter-spacing and line-heights matching the atomic specification.
