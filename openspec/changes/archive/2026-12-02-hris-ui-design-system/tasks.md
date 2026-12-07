## 1. Project Scaffolding & Design Token Setup

- [x] 1.1 Scaffold SvelteKit project configured with Svelte 5 and TypeScript, verifying `npm run check` or `vite build` executes cleanly.
- [x] 1.2 Install and configure Tailwind CSS, establishing `src/lib/styles/tokens.css` with all color, surface, border, and status variables from `hris-design-system.md`, and verify custom token classes resolve in Tailwind.
- [x] 1.3 Create reactive theme management store in `src/lib/stores/theme.svelte.ts` managing light/dark mode toggling, `localStorage` persistence, and verifying document class synchronization.

## 2. Atomic UI Primitives

- [x] 2.1 Implement `Button.svelte` supporting `primary`, `secondary`, `outline`, `ghost`, and `danger` variants with default, hover, focus, active, disabled, and loading states; verify by rendering all variations.
- [x] 2.2 Implement `Badge.svelte` supporting all semantic HR status styles (Present, Late, Absent, Leave, Holiday, Movement, Weekend) with soft backgrounds and text colors; verify against token specs.
- [x] 2.3 Implement `Input.svelte` and `Select.svelte` form controls supporting icons, labels, helper text, and error states; verify interaction and focus rings.
- [x] 2.4 Implement `Card.svelte` surface containers supporting standard, elevated, and stat metric card layouts; verify padding and border radius.
- [x] 2.5 Implement `Table.svelte` primitive with structured header, hoverable row highlights, and status column alignment; verify with sample tabular data.
- [x] 2.6 Implement `Modal.svelte` dialog with backdrop overlay, smooth open/close transitions, escape key dismissal, and action buttons; verify keyboard and click dismissal.

## 3. Layout & Navigation Shell

- [x] 3.1 Implement `Sidebar.svelte` with collapsible state, brand header, navigation item groups, active indicators, and collapsed tooltips; verify toggle animation.
- [x] 3.2 Implement `Header.svelte` with brand gradient banner, search entry point, `ThemeToggle.svelte` button, and profile summary avatar; verify theme toggling from header.
- [x] 3.3 Compose `AppShell.svelte` inside `src/routes/+layout.svelte` wrapping page content with responsive sidebar and header.

## 4. Showcase View & Visual Verification

- [x] 4.1 Create interactive Design System Showcase on `src/routes/+page.svelte` presenting every component variant, state, and size.
- [x] 4.2 Verify light and dark mode parity across all components and surfaces in the running development server.
