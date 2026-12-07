## Why

The HRIS platform requires a solid, enterprise-grade UI foundation that adheres strictly to the atomic specification in `hris-design-system.md`. By bootstrapping a clean Svelte 5 + raw Tailwind CSS architecture focused purely on the design system, layout, and visual components, we establish a cohesive, theme-switchable (light/dark) frontend shell before layering on heavy backend or domain logic.

## What Changes

- Scaffold a greenfield SvelteKit project configured with Svelte 5 (Runes) and TypeScript.
- Set up Tailwind CSS integrated with the custom design tokens from `hris-design-system.md` (surfaces, typography, brand blues, semantic status colors for Present/Late/Absent/Leave, gradients, and shadows).
- Create an AppShell layout featuring:
  - Collapsible Sidebar with navigation items (Dashboard, Attendance, Leave, Clearance / Final Settlement, Settings).
  - Header / Topbar with brand banner gradient, user profile dropdown mockup, and a light/dark theme toggle.
- Build 100% custom, raw Tailwind-styled Svelte 5 UI primitives:
  - Button (`primary`, `secondary`, `outline`, `ghost`, `danger`, with loading/disabled states).
  - Badge / Status Pill (Present, Late, Absent, Leave, Holiday, Movement).
  - Input & Form Controls (text inputs, selects, search bars with icons, focus rings, validation error states).
  - Surface Card (standard container, elevated card, stat metric card).
  - Data Table (header styling, alternating/hover rows, sticky header, status cells).
  - Modal / Dialog (overlay backdrop, header, content, action footer).
- Build a dedicated Design System Showcase / Component Explorer page (`/design-system` or root `/`) to visually demonstrate and verify all components, states, and themes.

## Capabilities

### New Capabilities
- `ui-design-system`: The core atomic design system tokens, AppShell layout, theme switching, and reusable UI components implemented in Svelte 5 and raw Tailwind CSS.

### Modified Capabilities
<!-- None -->

## Impact

- Initializes package configuration (`package.json`, `svelte.config.js`, `tailwind.config.js` or Tailwind v4 stylesheet, `vite.config.ts`).
- Establishes the reusable frontend component library under `src/lib/components/ui/` and layout components under `src/lib/components/layout/`.
- Prepares the project for subsequent feature modules (such as the Employee Directory and Final Settlement Workflow) without rework.
