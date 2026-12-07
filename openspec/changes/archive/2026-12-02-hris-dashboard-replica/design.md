# Design: 1:1 Dashboard Replica Architecture

## Context

See `proposal.md` for motivation. The dashboard page at `src/routes/+page.svelte` is currently a placeholder. The target design reference (`media_1789630453204.png`) provides the exact visual specification for the executive overview, comprising metric stat cards, requests tracker, an attendance heat map, favourites widget, categorized leave balance meters, and annual holiday timeline.

## Goals / Non-Goals

**Goals:**
- Deliver a 1:1 pixel-perfect replica of the dashboard layout, gaps, padding, colors, and typography.
- Decompose the page into clean, single-responsibility, reusable Svelte 5 components under `src/lib/components/dashboard/`.
- Provide typed mock models in `src/lib/data/dashboardMockData.ts`.
- Ensure responsive behavior (mobile, tablet, desktop) and seamless dark mode theme switching.

**Non-Goals:**
- Real backend API persistence (all data will be loaded from the structured mock store).
- Changes to the sidebar or top bar navigation components.

## Decisions

### 1. Asymmetric 12-Column Responsive Grid
- **Choice**:
  - Top row: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6` for stat cards.
  - Main body: `grid grid-cols-1 lg:grid-cols-12 gap-6`:
    - **Left Column (`lg:col-span-8 space-y-6`)**:
      - Nested 2-column grid (`grid grid-cols-1 md:grid-cols-2 gap-6`):
        - `MyRequestsCard.svelte` (left)
        - `AttendanceHeatMap.svelte` (right)
      - `HolidaysCard.svelte` (full width of the 8-column section directly below).
    - **Right Column (`lg:col-span-4 space-y-6`)**:
      - `FavouritesCard.svelte` (top)
      - `LeaveBalanceCard.svelte` (bottom)
- **Rationale**: Replicates the precise spatial relationship from the design reference, where the right edge of the Holidays card aligns with the Attendance Heat Map, and the right column stacks Favourites above Leave Balance.

### 2. Component Modularization & File Hierarchy
- `src/lib/data/dashboardMockData.ts`: Holds TypeScript types (`DashboardStat`, `AttendanceDay`, `LeaveBalanceItem`, `HolidayItem`) and initial datasets.
- `src/lib/components/dashboard/`:
  - `DashboardStats.svelte`: Renders the 4 top cards with custom badge colors and tracking typography.
  - `MyRequestsCard.svelte`: Renders the requests counter with faint user silhouette SVG watermark, blue action badge, and inbox action.
  - `AttendanceHeatMap.svelte`: Renders the 7-col x 5-row matrix (Aug 26 - Sep 25), Today highlight ring on Thu 17, and the 8-status legend.
  - `FavouritesCard.svelte`: Renders the quick-access star card.
  - `LeaveBalanceCard.svelte`: Renders the 4 leave categories with progress meters and taken/remaining fractions.
  - `HolidaysCard.svelte`: Renders the holiday list with pink calendar icon and national holiday badge.
- `src/routes/+page.svelte`: Orchestrates the components in a clean, declarative template under 70 lines.

### 3. Attendance Heat Map Geometry & Status Tokens
- Columns: `Wed`, `Thu`, `Fri`, `Sat`, `Sun`, `Mon`, `Tue`
- Rows: 5 weeks covering Aug 26 to Sep 25, 2026.
- Statuses:
  - `present`: Emerald (`#10b981`)
  - `late`: Amber (`#f59e0b`)
  - `absent`: Rose (`#ef4444`)
  - `leave`: Blue (`#3b82f6`)
  - `movement`: Purple (`#8b5cf6`)
  - `weekend`: Slate (`#64748b`)
  - `holiday`: Teal (`#14b8a6`)
  - `no_data`: Light slate (`#f1f5f9` / dark: `slate-800`)
- Cell Size: `w-9 h-11` (approx 36x44px), `rounded-lg`, with smooth hover scale and active ring on Thu 17 (`ring-2 ring-emerald-400 ring-offset-2`).

## Risks / Trade-offs

- **[Risk]** Calendar matrix squishing on narrow mobile screens.
  - **Mitigation**: Heat map wrapper uses `overflow-x-auto` on extra small viewports (`<400px`) and responsive cell sizing (`w-8 h-10` on mobile, `w-9 h-11` on desktop).
- **[Risk]** Dark mode contrast discrepancies on progress bars or heat map text.
  - **Mitigation**: Use designated text contrast tokens (`text-white` on colored cells, `dark:bg-slate-900` on surfaces, `dark:border-slate-800` on card borders).
