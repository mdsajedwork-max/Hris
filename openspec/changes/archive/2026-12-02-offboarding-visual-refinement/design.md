## Context

See `proposal.md` for background and motivation. The Offboarding & Final Settlement module (`/offboarding`) contains visual drift compared to the HRIS design system tokens (`tokens.css`) and dashboard pages. This technical design specifies the token mappings, component adjustments, and styling refinements required for full visual harmony.

## Goals / Non-Goals

**Goals:**
- Attain 100% visual and token parity with the HRIS design system and executive dashboard.
- Unify control heights across toolbar elements to standard `h-9` (36px).
- Align KPI metric cards with `DashboardStats` gradient tiles (`grad-blue`, `grad-orange`, `grad-purple`, `grad-green`).
- Refine the Net Settlement Top-Sheet banner for balanced contrast in both light and dark modes.
- Replace hardcoded utility classes with semantic design tokens (`status-present`, `status-absent`, `status-late`).

**Non-Goals:**
- Altering business logic, state machines, or calculation algorithms.
- Modifying mock employee records or routing.

## Decisions

### Decision 1: Dashboard-Grade Gradient Tiles for KPI Metric Cards
- **Choice**: In `OffboardingStats.svelte`, style the 4 metric card icon containers with the official design system gradient classes:
  - Active Separations: `grad-blue text-white shadow-xs`
  - Pending Clearances: `grad-orange text-white shadow-xs`
  - Ready for Audit: `grad-purple text-white shadow-xs`
  - Disbursed This Month: `grad-green text-white shadow-xs`
- **Typography Alignment**: Apply `text-[11px] font-extrabold uppercase tracking-wider text-text-muted` to labels and `text-[30px] font-black text-text-primary tracking-tight leading-none` to numerical values, creating 1:1 parity with `DashboardStats.svelte`.

### Decision 2: Directory Toolbar Control Height Normalization (`h-9`)
- **Choice**: Standardize the height of all filter elements in `SeparationDirectory.svelte`:
  - Search Input: `h-9 pl-9 pr-8 text-xs rounded-lg border-border-default bg-surface`
  - Department Blocker Select: `h-9 px-3 text-xs rounded-lg border-border-default bg-surface`
  - Unit Segmented Pill Group: Container `h-9 p-0.5 rounded-lg bg-inset border border-border-default` with inner buttons `h-8 px-3 rounded-md text-xs font-bold`
- **Rationale**: Eliminates the current 2-4px baseline jitter, ensuring a clean, disciplined enterprise toolbar.

### Decision 3: Harmonized Net Settlement Banner Architecture
- **Choice**: Refactor the Net Settlement Payable container in `SettlementTopSheet.svelte` from a solid `bg-slate-900` box into a theme-adaptive card:
  - Container: `rounded-xl p-5 border border-border-default bg-surface dark:bg-surface-alt shadow-xs relative overflow-hidden`
  - Accent Bar: Left highlight border `border-l-4 border-l-status-present`
  - Typography: `text-[11px] font-extrabold uppercase tracking-wider text-text-muted` and `text-3xl font-black text-status-present-text`
  - Cheque Route Badge: `bg-status-present-bg text-status-present-text border border-status-present/30`
- **Rationale**: In Light Mode, it harmoniously integrates with the white/slate card canvas without creating a heavy black void. In Dark Mode, it provides crisp readability and high contrast.

### Decision 4: Semantic Status Token Discipline
- **Choice**: Systematically replace hardcoded Tailwind `rose-*` and `emerald-*` color classes:
  - Deductions and Recoveries: `bg-status-absent-bg/40 text-status-absent-text border-status-absent/30`
  - Gross Earnings: `bg-status-present-bg/40 text-status-present-text border-status-present/30`
  - Table Status Badges: Use semantic design tokens with soft alpha backgrounds (`--status-*-bg`).

## Risks / Trade-offs

- **[Risk: Light/Dark theme contrast regression]**  
  → *Mitigation*: Verify every modified component in both Light and Dark modes using live browser inspection to ensure compliance with WCAG 2.1 AA text contrast standards.
