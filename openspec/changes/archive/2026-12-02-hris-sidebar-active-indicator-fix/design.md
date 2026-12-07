## Context

In `src/lib/components/layout/Sidebar.svelte`, the vertical indicator bar was declared using `top-1 bottom-1` inside a parent `<div class="relative">` container that also housed all open child accordion items. Consequently, when `Self Service` opened, the bar elongated down the entire height of the expanded submenu (~350px). See `proposal.md` for full motivation.

## Goals / Non-Goals

**Goals:**
- Confine the primary blue vertical indicator bar strictly to the `Self Service` header row (~40px).
- Ensure the bar terminates at the bottom edge of the button row pill.
- Keep child submenus and dotted tree connector lines free from overlapping indicator bars.

**Non-Goals:**
- Changing accordion toggle logic or routes.
- Modifying tree connector line styling or icon selections.

## Decisions

### Decision 1: Scope Indicator to Button Header Row
- **Choice**: Wrap the `Self Service` top-level button row inside its own dedicated `relative` container:
  ```svelte
  <div class="relative">
      {#if isSelfServiceActive && !collapsed}
          <div class="absolute left-0 top-0.5 h-[40px] w-[3.5px] bg-primary rounded-r-sm z-10 pointer-events-none"></div>
      {/if}
      <div class="px-3">
          <button ... class="h-[42px] ...">
              ...
          </button>
      </div>
  </div>
  ```
- **Rationale**: Isolates the height context of the indicator strictly to the button row, preventing expanded accordion children from altering its vertical bounds.
- **Alternatives Considered**: Using fixed pixel offsets; rejected because separating container boundaries is structurally cleaner and handles dynamic font sizes or line wrapping gracefully.

## Risks / Trade-offs

- None identified. Layout maintains full keyboard accessibility and reactive routing.
