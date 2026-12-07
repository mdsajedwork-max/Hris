# settlement-card-presentation Specification

## Purpose
Defines the presentation hierarchy, layout constraints, typography, and theme-adaptive rendering for the Net Settlement Payable card within the offboarding settlement workspace.

## Requirements

### Requirement: Corner Radius and Border Uniformity
The Net Settlement Payable card SHALL utilize a uniform 1px outer border without asymmetrical heavy edge borders (such as left-border accents) that cause corner radius distortion on rounded containers. Visual accentuation MUST be achieved using internal visual indicators such as vertical accent pills or status-tinted header badges.

#### Scenario: Outer Card Border Rendering
- **WHEN** the Net Settlement Payable card is rendered on the offboarding page
- **THEN** its outer container displays uniform `rounded-xl` geometry with an even `border-border-default` stroke and no clipped or distorted corner curves in either light or dark mode.

### Requirement: Payout Hero Layout and Uncluttered Spacing
The monetary payable figure SHALL be displayed in an unconstrained full-width hero block, ensuring high-value currency strings (e.g. ৳ 3,57,950) do not collide with or compress adjacent bank names or routing labels.

#### Scenario: Long Bank Name Formatting Without Number Collision
- **WHEN** an employee record contains a lengthy bank name (such as "Islami Bank Bangladesh Limited")
- **THEN** the net payable amount retains full horizontal breathing room in large monospace typography and the bank name is formatted within its dedicated ledger section without clipping or horizontal text squashing.

### Requirement: Grouped Transaction Banking Ledger Inset
The card SHALL group all payout transaction metadata—including disbursement route, issuing bank institution, account number, branch, and company unit—into a dedicated visual inset box distinct from the primary payable figure.

#### Scenario: Inset Metadata Structure
- **WHEN** an administrator views the settlement payment details
- **THEN** the lower portion of the card renders a structured inset container featuring an institutional landmark icon, legible bank name and route, audit-ready monospace account number with branch, and unit tag.

### Requirement: Dual Theme Contrast Preservation
The card container, hero payout typography, status badges, and banking inset box SHALL strictly utilize semantic design tokens (`bg-surface`, `bg-inset`, `text-status-present-text`, `bg-status-present-bg`, `border-border-subtle`) to preserve proper contrast ratios across both light and dark modes.

#### Scenario: Theme Switch Inspection
- **WHEN** toggling between Light and Dark application themes
- **THEN** the Net Settlement Payable card maintains legible contrast, subtle surface elevation, and emerald status accents without harsh border artifacts or illegible muted text.
