## Context

- `/learning-development/needs` is a bare `PageHero` (from `ld-training-needs-blank`). The menu entry `needs` already exists.
- The employee master (`employees.ts`) has `department`, `employmentType`, `designation` and `category`, with lists `DEPARTMENTS`, `EMPLOYMENT_TYPES`, `CATEGORIES` and `DESIGNATIONS` (plus head designations such as GM and CFO on some records).
- The existing `resolveAudience` / `Chip` model ORs every pick together. That is right for invitations, but wrong for "Factory **and** Worker", so it isn't reused for matching.
- Stores use `readJson`/`writeJson` (`self-exit/storage`), a versioned key and `ensure()`.
- `normTopic` (`requests/needs.ts`) normalises case and spaces.
- Desk layout: `PageHero` + `-mt-12 grid lg:grid-cols-[var(--desk-panel-w)_1fr]` with `AmberPanel` / `AttentionItem` (as in `responses/+page.svelte`).

## Goals / Non-Goals

**Goals:** one pure, testable rule engine that both lists share, live assignment, and seeds that mirror the master sheet.

**Non-Goals:** courses and cycles (later tabs), nested boolean logic, and history or versioning of rules.

## Decisions

0. **Levels belong to designations** (decided after the first build). `levels: LevelDef[]` plus `designations: { name, level|null }[]`. `assignLevels` gives each employee their designation's level, and `designationRows` lists sheet designations plus master ones. Only clusters use the rule engine below. Storage key `ld-tna-groups-v2`.

1. **Shared types** (`tna/groups.ts`, pure):
   ```
   GroupRule { departments: string[]; employmentTypes: string[]; designations: string[]; categories: string[]; include: string[]; exclude: string[] }
   Group     { id: string; name: string; rule: GroupRule }
   GroupKind = 'level' | 'cluster'
   ```
   - `matches(rule, e)` follows the spec: exclude, then include, then "has any condition" and every non-empty condition matches. Designations are compared with `normTopic`.
   - `members(rule, employees)` returns the people a rule matches, before ordering.
   - `assign(groups, employees)` returns `Map<empId, { group: string; also: string[] }>` (first match, plus later matches) and `unassigned: Employee[]`.
   - One function for both kinds: levels and clusters differ only in their seeds and labels.
   - *Alternative:* store the member lists. Rejected, because the groups wouldn't be dynamic.

2. **Seeds from the master sheet.**
   - **Levels:** Upper = the sheet's Top designations plus the short forms in the master (AGM, DGM, GM, CTO). Mid = the sheet's Mid designations. Low = the sheet's Junior designations. Operator stays unassigned on purpose, to show the flow.
   - **Clusters:** the 17 sheet names, in sheet order. Rules for the master departments: Factory → Factory, Sales → Sales, Finance → Accounts & Finance, HR and L&D → HR, IT → IT. The rest start empty.
   - Ids are stable slugs, so reordering and renaming don't break anything.

3. **Store** (`tna/groups.svelte.ts`, key `ld-tna-groups-v1`): `levels: Group[]`, `clusters: Group[]` and `ready`.
   - Mutators take a kind: `add(kind, name)`, `rename`, `setRule`, `move(kind, id, ±1)`, `remove`, `resetAll()`. Each name-taking one returns an error string or null, using the validator `nameError(name, list, exceptId?)`.
   - The whole lists are stored, because there's no other "seed + overrides" need here and it keeps reset trivial.
   - The store exposes derived `assignment(kind)` through the pure `assign`.

4. **UI** (`components/learning-development/needs/`):
   - **`GroupsTab.svelte`** (props `kind`): an ordered list of group cards. Each card shows the name, a rule summary (e.g. "Department: Factory · Category: Worker"), the member count, Up/Down, Edit, Delete (two-step confirm) and "View people". After the list comes a "Not assigned" row, then an Add input. One component serves both tabs.
   - **`RuleEditor.svelte`** (Modal): the name, then four chip pickers (toggle buttons of master values plus existing rule values), then include and exclude pickers (an employee search Select that adds chips), then a live "N match" count with a scrollable list.
   - **`PeopleDrawer.svelte`** (Modal): people for a group, or the unassigned list. It shows name, ID, department, designation, and "also matches".
   - **Page:** the hero with four figures, a "Reset to sample groups" link, and the amber panel. Its items link to the relevant tab: missing levels, missing clusters, groups with 0 members (one collapsed line per tab). The right side has the tab chips Levels | Clusters.

## Risks / Trade-offs

- [Seeded empty clusters show as "0 members" and fill the attention panel] → They're collapsed into one line per tab ("12 clusters have no members").
- [First match wins can hide a mis-ordered rule] → The "also matches" hints on member rows, and the order is visible as a numbered list.
- [Designation spelling differs between the ERP and the rules] → `normTopic` comparison, and picker values come from the master itself.
