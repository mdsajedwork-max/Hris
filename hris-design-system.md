# HRIS Design System — Atomic Specification v2 (Exhaustive)

Reverse-engineered from UI screenshots: Dashboard (light + dark), Attendance, Apply for Leave, TA/DA Application, Profile Menu, Theme Picker.

RULES OF THIS DOCUMENT
1. Every component lists ALL style properties in a fixed order. If a property does not apply, it is written explicitly as `none` or `0` — nothing is left implicit.
2. Every component lists ALL interaction states: Default, Hover, Focus, Active/Pressed, Selected/Checked, Disabled, Error, Loading, Empty. States that change nothing are marked `no change`. States that cannot occur are marked `N/A`.
3. In state tables, only changed properties are listed; every unlisted property equals the Default value.
4. All colors reference the tokens in Part 1. Hard hex is given inline for zero ambiguity.

CANONICAL PROPERTY ORDER (used in every table)
display · position · width · height · padding · margin · gap · background · border · border-radius · box-shadow · overflow · font (size · weight · line-height · letter-spacing · transform) · color · text-align · cursor · opacity · outline · transition · z-index

---

# PART 1 — DESIGN TOKENS

## 1.1 Light Theme — Surfaces & Text
| Token | Value |
|---|---|
| --bg-app | #F1F5F9 |
| --bg-surface | #FFFFFF |
| --bg-surface-alt | #F8FAFC |
| --bg-inset | #F1F5F9 |
| --border-default | #E2E8F0 |
| --border-subtle | #EEF2F6 |
| --text-primary | #0F172A |
| --text-secondary | #475569 |
| --text-muted | #94A3B8 |
| --text-disabled | #CBD5E1 |

## 1.2 Brand (Blue theme active)
| Token | Value |
|---|---|
| --primary | #2563EB |
| --primary-strong | #1D4ED8 |
| --primary-pressed | #1E40AF |
| --primary-soft | #EFF6FF |
| --primary-soft-border | #BFDBFE |
| --primary-disabled | #93C5FD |
| --banner-grad | linear-gradient(90deg, #1E3A8A 0%, #2563EB 100%) |

## 1.3 Semantic / Status
| Name | Solid | Soft BG | Soft Text |
|---|---|---|---|
| success / Present | #10B981 | #D1FAE5 | #059669 |
| warning / Late | #F59E0B | #FEF3C7 | #B45309 |
| warning-alt (calendar Late) | #F97316 | #FFEDD5 | #C2410C |
| danger / Absent | #EF4444 | #FEE2E2 | #DC2626 |
| info / Leave | #3B82F6 | #DBEAFE | #1D4ED8 |
| movement | #8B5CF6 | #EDE9FE | #6D28D9 |
| weekend | #6B7280 | #F1F5F9 | #64748B |
| holiday | #2DD4BF | #CCFBF1 | #0D9488 |
| nodata | #E5E7EB | #F8FAFC | #94A3B8 |
| unprocessed | #0E7490 | none | none |

## 1.4 Icon-Tile Gradients
| Token | Value |
|---|---|
| --grad-green | linear-gradient(135deg, #34D399, #10B981) |
| --grad-blue | linear-gradient(135deg, #60A5FA, #3B82F6) |
| --grad-purple | linear-gradient(135deg, #A78BFA, #8B5CF6) |
| --grad-orange | linear-gradient(135deg, #FBBF24, #F59E0B) |

## 1.5 Dark Theme overrides (all other tokens unchanged)
| Token | Value |
|---|---|
| --bg-app | #0B0F17 |
| --bg-surface | #0F1420 |
| --bg-surface-alt | #141B2A |
| --bg-inset | #131A28 |
| --border-default | #1E293B |
| --border-subtle | #1A2332 |
| --text-primary | #F8FAFC |
| --text-secondary | #CBD5E1 |
| --text-muted | #64748B |
| --text-disabled | #334155 |
| --primary-soft | rgba(37,99,235,0.15) |
| --shadow-card | none (use 1px border instead) |
| --shadow-dropdown | 0 10px 30px rgba(0,0,0,0.5) |
| Soft pill backgrounds | 15% alpha of solid color; pill text = 300-tint (e.g. Late text #FCD34D) |

## 1.6 Theme Accent Presets (theme picker swaps the whole --primary family)
| Theme | Primary | Strong | Soft | Soft-border | Disabled |
|---|---|---|---|---|---|
| Green | #059669 | #047857 | #ECFDF5 | #A7F3D0 | #6EE7B7 |
| Blue (default) | #2563EB | #1D4ED8 | #EFF6FF | #BFDBFE | #93C5FD |
| Purple | #8B5CF6 | #7C3AED | #F5F3FF | #DDD6FE | #C4B5FD |
| Red | #EF4444 | #DC2626 | #FEF2F2 | #FECACA | #FCA5A5 |
| Orange | #F97316 | #EA580C | #FFF7ED | #FED7AA | #FDBA74 |
| Emerald | #10B981 | #059669 | #ECFDF5 | #A7F3D0 | #6EE7B7 |
| Cyan | #06B6D4 | #0891B2 | #ECFEFF | #A5F3FC | #67E8F9 |
| Pink | #EC4899 | #DB2777 | #FDF2F8 | #FBCFE8 | #F9A8D4 |

## 1.7 Typography
| Token | Value |
|---|---|
| font-family | 'Inter', 'Public Sans', -apple-system, 'Segoe UI', sans-serif |
| base size | 14px |
| base line-height | 1.5 |
| weights used | 400, 500, 600, 700, 800 |

Type scale (size / weight / line-height / letter-spacing / transform / color):
| Style | Spec |
|---|---|
| display | 28px / 800 / 36px / -0.02em / none / --text-primary |
| h1-panel | 18px / 700 / 24px / 0 / none / #FFFFFF |
| h2-card | 16px / 700 / 22px / 0 / none / --text-primary |
| h3-section | 14px / 600 / 20px / 0 / none / --text-primary |
| stat-number | 27px / 800 / 32px / -0.01em / none / --text-primary |
| stat-number-lg | 30px / 800 / 36px / 0 / none / tile accent |
| body | 14px / 400 / 20px / 0 / none / --text-secondary |
| body-medium | 14px / 500 / 20px / 0 / none / --text-secondary |
| label-micro | 11px / 600 / 14px / 0.06em / uppercase / --text-muted |
| caption | 12px / 400 / 16px / 0 / none / --text-muted |
| link | 13px / 600 / 18px / 0 / none / --primary |
| badge | 12px / 600 / 16px / 0 / none / semantic soft-text |

## 1.8 Spacing scale
4 / 6 / 8 / 10 / 12 / 14 / 16 / 20 / 24 / 32 / 40 px.
| Token | Value |
|---|---|
| --space-card-pad | 20px |
| --space-card-gap | 20px |
| --space-content-pad | 28px |
| --space-input-x | 14px |
| --space-section-gap | 16px |

## 1.9 Radius
| Token | Value |
|---|---|
| --radius-sm | 6px |
| --radius-md | 8px |
| --radius-lg | 12px |
| --radius-xl | 16px |
| --radius-full | 9999px |

## 1.10 Shadows
| Token | Value |
|---|---|
| --shadow-card | 0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04) |
| --shadow-dropdown | 0 10px 30px rgba(15,23,42,0.12) |
| --shadow-focus | 0 0 0 3px rgba(37,99,235,0.25) |

## 1.11 Icons
Outline style (Lucide/Feather), stroke 1.75px, round caps. Sizes: 16 / 18 / 20 / 22px. Color: inherits text color unless stated.

## 1.12 Layout constants
| Token | Value |
|---|---|
| --sidebar-w | 268px |
| --topbar-h | 60px |
| content max-width | none (fluid) |
| standard transition | all 150ms ease |
| theme-switch transition | background-color 200ms ease, color 200ms ease |

## 1.13 Global element defaults (apply to every component unless overridden)
| Prop | Value |
|---|---|
| position | static |
| margin | 0 |
| box-shadow | none |
| overflow | visible |
| letter-spacing | 0 |
| text-transform | none |
| text-align | left |
| cursor | default |
| opacity | 1 |
| outline | none |
| transition | none |
| z-index | auto |
| box-sizing | border-box (global) |

---

# PART 2 — ATOMS

## A1. Logo Block
Container:
| Prop | Value |
|---|---|
| display | flex; align-items:center |
| width | 100% of sidebar (268px) |
| height | 60px |
| padding | 0 20px |
| gap | 10px |
| background | transparent (inherits sidebar --bg-surface) |
| border | none; bottom edge shares sidebar border only if topbar divider desired: 0 |
| border-radius | 0 |
| cursor | pointer (links to Dashboard) |
Mark ("H"):
| Prop | Value |
|---|---|
| width / height | 36px / 36px |
| background | --primary |
| border | none | border-radius | 10px |
| font | 18px / 800 / 1 / 0 / none | color | #FFFFFF | text-align | center |
Wordmark ("HRIS"): font 18px / 800 / 24px / 0.02em / none; color --primary.
States: Hover — no change (optionally opacity 0.9). Focus/Active/Selected/Disabled/Error/Loading/Empty — N/A.

## A2. Avatar
| Prop | Value |
|---|---|
| display | inline-block |
| width / height | 36px (sidebar, menu) · 40px (profile menu header) · 48px (blue banners) |
| padding / gap | 0 / 0 |
| background | #E2E8F0 (light) · #1E293B (dark) — empty placeholder, no initials |
| border | none. On blue banner: 2px solid rgba(255,255,255,0.25) |
| border-radius | --radius-full |
| box-shadow | none | overflow | hidden |
| cursor | pointer when clickable (sidebar footer), else default |
States: Hover — no change. Focus — --shadow-focus when part of a button. Active/Selected/Disabled/Error — N/A. Loading — skeleton pulse bg #E2E8F0→#F1F5F9 1.2s. Empty — gray circle as above (default IS the empty state).

## A3. Button / Primary
| Prop | Value |
|---|---|
| display | inline-flex; align-items:center; justify-content:center |
| width | auto (hug content) |
| height | 42px |
| padding | 0 18px |
| gap | 8px (icon 16px + label) |
| background | --primary #2563EB |
| border | none (0) |
| border-radius | 10px |
| box-shadow | none |
| font | 14px / 600 / 20px / 0 / none |
| color | #FFFFFF |
| text-align | center |
| cursor | pointer |
| transition | background 150ms ease, box-shadow 150ms ease, transform 100ms ease |
States:
| State | Changes |
|---|---|
| Hover | background #1D4ED8 |
| Focus-visible | box-shadow --shadow-focus |
| Active/Pressed | background #1E40AF; transform translateY(1px) |
| Disabled | background #93C5FD; cursor not-allowed; hover/active suppressed |
| Selected | N/A |
| Error | N/A |
| Loading | opacity 0.85; cursor progress; 16px white spinner replaces icon |
| Empty | N/A |
Instances: Upload File, Add Transport Expense (width 100% of grid cell).

## A4. Button / Primary Full-Width
Same as A3 with: width 100%; height 46px; border-radius 10px; leading icon 18px.
Instances: "＋ Apply for Leave", "✓ Submit Application". Both screenshots show the Disabled state (#93C5FD) until form valid. All states as A3.

## A5. Button / Outline
| Prop | Value |
|---|---|
| display | inline-flex; align-items:center; justify-content:center |
| width | auto | height | 42px |
| padding | 0 16px | gap | 8px |
| background | --bg-surface #FFFFFF |
| border | 1px solid --border-default #E2E8F0 |
| border-radius | 8px |
| box-shadow | none |
| font | 14px / 500 / 20px / 0 / none | color | --text-secondary |
| cursor | pointer | transition | all 150ms ease |
States:
| State | Changes |
|---|---|
| Hover | background --bg-surface-alt; border-color #CBD5E1 |
| Focus-visible | border-color --primary; box-shadow --shadow-focus |
| Active | background --bg-inset |
| Disabled | color --text-disabled; background --bg-surface-alt; cursor not-allowed |
| Selected/Error/Loading/Empty | N/A |
Instance: "Select Attachment Type" (leading doc icon 16px).

## A6. Icon Button (topbar: hamburger, sun/moon, star)
| Prop | Value |
|---|---|
| display | inline-flex; align-items:center; justify-content:center |
| width / height | 36px / 36px |
| padding | 0 | gap | 0 |
| background | transparent |
| border | none | border-radius | 8px |
| box-shadow | none |
| color (icon 20px) | --text-secondary |
| cursor | pointer | transition | background 150ms ease |
States:
| State | Changes |
|---|---|
| Hover | background --bg-inset |
| Focus-visible | box-shadow --shadow-focus |
| Active | background #E2E8F0 (light) / #1E293B (dark) |
| Selected (star favourited) | icon fill --warning #F59E0B |
| Disabled | color --text-disabled; cursor not-allowed |
| Error/Loading/Empty | N/A |

## A7. Circular Soft Icon Button ("My Requests" arrow)
| Prop | Value |
|---|---|
| width / height | 36px / 36px |
| background | --primary-soft (dark: rgba(37,99,235,.15)) |
| border | none | border-radius | --radius-full |
| color (icon 18px) | --primary |
| cursor | pointer | transition | background 150ms ease |
States: Hover — background --primary-soft-border. Focus — --shadow-focus. Active — background #BFDBFE. Disabled — opacity 0.5; cursor not-allowed. Others — N/A.

## A8. Swap Button (From ↔ To)
| Prop | Value |
|---|---|
| width / height | 44px / 44px |
| background | --bg-surface |
| border | 1px solid --border-default | border-radius | 8px |
| color (arrow icon 18px) | --text-secondary |
| cursor | pointer |
States: Hover — border-color --primary; icon color --primary. Focus — --shadow-focus. Active — background --primary-soft. Disabled — opacity 0.5. Others — N/A.

## A9. Add "+" Button (Movement Area)
| Prop | Value |
|---|---|
| width / height | 40px / 40px |
| background | --primary-soft |
| border | 1px solid --primary-soft-border | border-radius | 8px |
| color ("+" icon 18px) | --primary |
| cursor | pointer |
States: Hover — background --primary; color #FFF. Focus — --shadow-focus. Active — background --primary-strong; color #FFF. Disabled — opacity 0.5. Others — N/A.

## A10. Text Input (base — parent of A11–A18)
| Prop | Value |
|---|---|
| display | flex; align-items:center |
| width | 100% of grid cell |
| height | 44px |
| padding | 0 14px |
| gap | 10px (when icon present, else 0) |
| background | --bg-surface (dark: --bg-surface-alt) |
| border | 1px solid --border-default |
| border-radius | 8px |
| box-shadow | none |
| font | 14px / 400 / 20px / 0 / none |
| color (value) | --text-primary |
| color (placeholder) | --text-muted |
| cursor | text |
| transition | border-color 150ms ease, box-shadow 150ms ease |
States:
| State | Changes |
|---|---|
| Hover | border-color #CBD5E1 |
| Focus | border-color --primary; box-shadow --shadow-focus |
| Active | same as Focus |
| Filled | color --text-primary (default already) — no visual change |
| Disabled / Read-only | background --bg-inset; color --text-muted; cursor not-allowed |
| Error | border-color --danger #EF4444; box-shadow 0 0 0 3px rgba(239,68,68,.2); helper text 12px #DC2626 below |
| Selected/Loading/Empty | N/A (Empty = placeholder shown) |
Field label (above input, when present): 13px / 600 / 18px / 0 / none; color --text-primary; margin-bottom 6px; required mark " *" color #EF4444.

## A11. Input with Leading Icon — inherits A10
Icon: 18px, positioned inside-left at 12px; input text starts at 40px.
Icon colors are semantic per field: From pin #2563EB · To pin #F97316 · Movement pin #F97316 · calendar #94A3B8 · start clock #2563EB · end clock #F97316 · duration timer #2563EB. All states as A10 (icon color never changes with state).

## A12. Search Input (sidebar) — inherits A10, overrides:
| Prop | Value |
|---|---|
| height | 40px |
| background | --bg-inset |
| border | none (0) |
| border-radius | 10px |
| icon | magnifier 16px --text-muted, left 12px |
| placeholder | "Search menus..." |
States: Hover — background #E8EEF5. Focus — box-shadow --shadow-focus; background --bg-surface; border 1px solid --primary. Disabled — opacity 0.6. Error — N/A.

## A13. Date Input — inherits A10
Leading: none (0). Trailing calendar icon 18px --text-muted at right 12px. Placeholder `mm/dd/yyyy`.
Range variant: value "01-Jan-2026 - 31-Dec-2026". Cursor: pointer (opens picker). All states as A10.

## A14. Time Input — inherits A10
Leading clock icon (blue start / orange end), value segments "08 : 00  AM" (tabular figures, gap 4px between segments), trailing gray clock icon 18px. All states as A10.

## A15. Number Stepper Input — inherits A10, overrides:
| Prop | Value |
|---|---|
| padding | 0 28px 0 12px (room for stepper) |
| leading icon | 16px money/currency icon, color per field: Own DA #10B981 · Other DA #10B981 · Own Hotel #8B5CF6 · Other Hotel #F97316 · Courier #10B981 · Other Cost #EF4444 · Amount #10B981 |
| internal label (compact grid variant) | 12px / 500 / --text-muted, sits above value inside field |
| value | 14px / 600 / --text-primary, default "0" |
| stepper | vertical ▲▼ chevrons 12px each, color --text-muted, right 8px, full-height hit area 24px wide |
Stepper states: Hover chevron — color --primary. Active chevron — color --primary-strong. Disabled — chevrons --text-disabled. Input states as A10. Min value 0; no negative (Error state per A10 if forced invalid).

## A16. Textarea — inherits A10, overrides:
height auto; min-height 88px; padding 12px 14px; resize vertical; placeholder "Remarks". All states as A10.

## A17. Select Trigger — inherits A10, overrides:
cursor pointer; leading contextual icon 18px (--text-muted or semantic: car for vehicle/transport, briefcase for purpose, bed context N/A); trailing chevron-down 16px --text-muted at right 12px; unselected text = placeholder --text-muted; selected text --text-primary.
Extra state — Open: border-color --primary; box-shadow --shadow-focus; chevron rotate(180deg) transition transform 150ms. Menu panel: see O5 pattern (bg --bg-surface, radius 12px, --shadow-dropdown, item height 40px).

## A18. Combobox ("Select or type reason") — inherits A17
Trailing controls: clear "×" 14px --text-muted (visible only when value set; hover color --danger) + divider none + chevron. Typing enabled; all other states as A17/A10.

## A19. Radio Button
| Prop | Value |
|---|---|
| display | inline-flex; align-items:center | gap | 8px |
| control size | 18px circle |
| background (control) | --bg-surface |
| border | 2px solid --border-default | border-radius | --radius-full |
| inner dot | 0 (none) |
| label | 14px / 500 / 20px / 0 / none; color --text-secondary |
| cursor | pointer | transition | border-color 150ms, background 150ms |
States:
| State | Changes |
|---|---|
| Hover | border-color #CBD5E1 |
| Focus-visible | box-shadow --shadow-focus |
| Checked | border-color --primary; inner dot 8px --primary |
| Checked+Hover | border-color --primary-strong; dot --primary-strong |
| Disabled | opacity 0.5; cursor not-allowed |
| Error | border-color --danger |
| Active/Loading/Empty | N/A |
Group "Night Stay?": group label 14px/600 --text-primary; options row gap 16px; "Yes" option has 16px moon icon before label, "No" has none.

## A20. Status Pill / Badge
| Prop | Value |
|---|---|
| display | inline-flex; align-items:center; justify-content:center |
| width | auto | height | 24px |
| padding | 0 12px | gap | 0 |
| border | none (0) | border-radius | --radius-full |
| box-shadow | none |
| font | 12px / 600 / 16px / 0 / none | text-align | center |
| cursor | default |
Variants (bg / text):
| Pill | BG | Text |
|---|---|---|
| Present | #D1FAE5 | #059669 |
| Late | #FEF3C7 | #B45309 |
| Absent | #FEE2E2 | #DC2626 |
| Weekend | #F1F5F9 | #64748B |
| Leave | #DBEAFE | #1D4ED8 |
| Movement | #EDE9FE | #6D28D9 |
| Holiday / National Holiday | #DBEAFE | #1D4ED8 |
Dark mode: bg = 15% alpha of solid; text = 300-tint.
States: Hover/Focus/Active/Selected/Disabled/Error/Loading — N/A (non-interactive). Empty — do not render.

## A21. Progress Bar
| Prop | Value |
|---|---|
| track: width 100%; height 6px; background #E2E8F0 (dark #1E293B); border none; border-radius --radius-full; overflow hidden |
| fill: height 6px; width = value%; border-radius --radius-full; background semantic (Casual #10B981 · Medical #EF4444 · empty 0-width none) |
| transition | width 300ms ease |
States: 0% — fill width 0 (track only). 100% — fill full. Hover/Focus/Active/Disabled — N/A. Loading — indeterminate shimmer optional (not in screenshots: none).

## A22. Legend Dot Item
Dot: 10px × 10px; border-radius 3px; background = status solid; border none. Label: 13px / 400 / --text-secondary; gap 6px. Item gap 16px; rows wrap, second row centered. States: all N/A (static).

## A23. Divider
width 100%; height 0; border-top 1px solid --border-subtle; margin per context (dropdowns 6px 0; card sections 16px 0). States: N/A.

## A24. Text Link ("Open Full Inbox →")
font 13px / 600 / 18px; color --primary; background none; border none; padding 0; cursor pointer.
States: Hover — text-decoration underline. Focus — --shadow-focus radius 4px. Active — color --primary-strong. Disabled — color --text-disabled. Others — N/A.

## A25. Gradient Icon Tile (stat cards)
width/height 44px; padding 0; background --grad-green|blue|purple|orange; border none; border-radius 12px; box-shadow none; icon 22px #FFFFFF centered; cursor default. States: all N/A (decorative).

## A26. Soft Icon Tile (card headers)
width/height 40px; background semantic soft (inbox #DBEAFE · activity #EDE9FE · calendar #DBEAFE · home #EDE9FE); border none; border-radius 10px; icon 20px semantic solid (#2563EB / #8B5CF6). States: N/A.

## A27. Breadcrumb
Container: display flex; align-items:center; gap 8px; height 100% of topbar.
| Part | Spec |
|---|---|
| Home icon | 16px --text-secondary |
| Crumb (inactive) | 13px / 500 / --text-secondary; hover: color --primary, cursor pointer |
| Separator "›" | 12px --text-muted; non-interactive |
| Mid crumb (disabled path) | 13px / 400 / --text-muted + gray folder icon 14px; cursor default |
| Current crumb | 13px / 600 / --primary + blue folder icon 14px; cursor default |
States beyond hover: Focus — --shadow-focus on link crumbs. Active/Disabled/others — N/A.

## A28. Step Number Circle
width/height 26px; background #E2E8F0 (dark #1E293B); border none; border-radius --radius-full; font 13px / 700 / 1; color --text-secondary; text-align center. States: Complete (optional) — background --primary, color #FFF. Others N/A.

## A29. Completion Status Radio (read-only indicator)
Control 16px circle; background transparent; border 2px solid --border-default; border-radius full; label 13px / 400 / --text-secondary; gap 8px; row gap 10px; cursor default.
States: Complete — border-color --primary; inner dot 6px --primary; label color --text-primary. Incomplete (default) — as above. Hover/Focus/Active/Disabled — N/A (non-interactive).

---

# PART 3 — MOLECULES

## M1. Sidebar Nav Item (top level)
| Prop | Value |
|---|---|
| display | flex; align-items:center |
| width | calc(100% - 24px); margin 0 12px |
| height | 42px |
| padding | 0 14px |
| gap | 12px (icon 18px + label) |
| background | transparent |
| border | none | border-radius | 8px |
| box-shadow | none |
| font | 14px / 500 / 20px / 0 / none | color | --text-secondary |
| trailing chevron (expandable) | 16px --text-muted, right-aligned |
| cursor | pointer | transition | background 150ms, color 150ms |
States:
| State | Changes |
|---|---|
| Hover | background --bg-inset |
| Focus-visible | box-shadow --shadow-focus |
| Active/Pressed | background #E2E8F0 |
| Selected (current route) | background --primary-soft; color --primary; font-weight 600; icon color --primary; PLUS active bar: 3px × 24px, background --primary, border-radius 0 3px 3px 0, absolutely placed at sidebar's left edge, vertically centered |
| Expanded (parent open) | chevron rotate(180deg); no bg change unless also Selected |
| Disabled | opacity 0.5; cursor not-allowed |
| Error/Loading/Empty | N/A |

## M2. Sidebar Nav Child Item (tree)
Inherits M1, overrides: height 38px; margin-left 28px (indent); icon 16px; connector guides: vertical line 1px solid --border-default running along indent axis + 10px horizontal tick per item, color --border-default.
States: identical to M1 (Selected shown on "Apply for Leave", "Apply for TA/DA", "My Attendance"). Guides never change color.

## M3. Sidebar Footer User Card
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 10px |
| width | calc(100% - 24px); margin 12px |
| height | auto | padding | 12px |
| background | --bg-surface-alt |
| border | 1px solid --border-subtle | border-radius | 12px |
| name | 14px / 700 / 18px / 0 / none / --text-primary |
| role | 11px / 700 / 14px / 0.05em / uppercase / --primary |
| org | 11px / 400 / 14px / 0 / uppercase kept as source "AVL-NL" / --text-muted |
| cursor | pointer | transition | background 150ms |
States: Hover — background --bg-inset. Focus — --shadow-focus. Active/Open (menu shown) — background --bg-inset; Profile Menu (O6) anchored above. Disabled/Error/Loading/Empty — N/A.

## M4. Stat Card (KPI)
Container:
| Prop | Value |
|---|---|
| display | flex; justify-content:space-between; align-items:flex-start |
| width | 1fr of 4-col grid | min-height | 104px |
| padding | 20px | gap | 12px |
| background | --bg-surface |
| border | none (dark: 1px solid --border-default) | border-radius | --radius-xl 16px |
| box-shadow | --shadow-card (dark: none) |
| cursor | default |
Content: label label-micro → 8px → number stat-number → 4px → caption 12px --text-muted (or none). Right: A25 tile.
Instances: WORK DAYS 15 / grad-green · MEALS THIS MONTH 21 / grad-blue · LEAVE BALANCE 24 "days available" / grad-purple · PENDING REQUESTS 0 "awaiting approval" / grad-orange.
States: Hover — no change (non-clickable). Focus/Active/Selected/Disabled/Error — N/A. Loading — skeleton bars. Empty — number renders "0" (never blank).

## M5. Card Header (icon + title + subtitle + action)
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 12px |
| width | 100% | height | auto | padding | 16px 20px |
| background | transparent; "My Requests" band variant: --bg-surface-alt with border-bottom 1px solid --border-subtle |
| title | h2-card | subtitle | 13px / 400 / --text-muted, margin-top 2px |
| left | A26 soft tile | right (optional) | A7 circular button, margin-left auto |
States: none on header itself; action button follows A7.

## M6. Heat Map Cell
| Prop | Value |
|---|---|
| display | flex; flex-direction:column; align-items:center; justify-content:center |
| width / height | 44px / 44px | padding | 0 | gap | 1px |
| border | none | border-radius | 8px | box-shadow | none |
| weekday text | 10px / 600 / 12px / 0 / none / #FFFFFF |
| date text | 13px / 700 / 16px / 0 / none / #FFFFFF |
| cursor | default (pointer if drilldown enabled) |
Variants (background / text):
| Status | BG | Text |
|---|---|---|
| Present | #10B981 | #FFFFFF |
| Late | #F59E0B | #FFFFFF |
| Absent | #EF4444 | #FFFFFF |
| Leave | #3B82F6 | #FFFFFF |
| Movement | #8B5CF6 | #FFFFFF |
| Weekend | #6B7280 | #FFFFFF |
| Holiday | #2DD4BF | #FFFFFF |
| Future / No data | #F1F5F9 (dark #141B2A) | --text-muted |
States: Today — box-shadow 0 0 0 2px #FCD34D (ring), all else unchanged. Hover — optional tooltip, no style change (none). Focus/Active/Selected/Disabled/Error — N/A. Grid: 7 cols, gap 6px.

## M7. Calendar Day Cell (Attendance month view)
| Prop | Value |
|---|---|
| display | flex; flex-direction:column; align-items:center; justify-content:center |
| width | 1fr (≈86px) | height | 56px | padding | 6px | gap | 2px |
| border | none (variant-specific below) | border-radius | 8px |
| date | 14px / 700 / 18px | status word | 12px / 600 / 14px |
| cursor | default |
Variants:
| Variant | BG | Border | Date color | Status color |
|---|---|---|---|---|
| Present | #D1FAE5 | none | #059669 | #059669 |
| Late | #FFEDD5 | none | #C2410C | #C2410C |
| Absent | #FEE2E2 | none | #DC2626 | #DC2626 |
| Weekend | #F1F5F9 | none | #64748B | #64748B |
| Future / Unprocessed | #FFFFFF | 1px solid #E2E8F0 | --text-secondary | none (no word) |
| Out-of-month | transparent | none | --text-disabled | none |
States: Today/Selected — box-shadow 0 0 0 2px #F59E0B (keeps variant bg; screenshot: 17 Present with amber ring). Hover — no change. Focus/Active/Disabled/Error/Loading — N/A.
Weekday header tile: width 1fr; height 48px; background #F1F5F9; border none; radius 8px; font 14px / 600 / --text-secondary; text-align center; states N/A.

## M8. Month Navigator
| Part | Spec |
|---|---|
| Arrow buttons "<" ">" | 32×32px; background --bg-surface; border 1px solid --border-default; radius 8px; icon 16px --text-secondary; states = A5 (hover border #CBD5E1 bg alt; focus ring; active bg-inset; disabled opacity .5 at range limits) |
| Month chip | height 36px; padding 0 12px; background --bg-surface; border 1px solid --border-default; radius 8px; content: calendar icon 16px + "September 2026" 14px/600 --text-primary; cursor pointer; states = A5; Open state opens month picker |
| Range label | 15px / 700 / --text-primary; margin-left 12px; "26 Aug 2026 - 25 Sept 2026"; states N/A |
Row: display flex; align-items:center; gap 10px; padding 16px 20px.

## M9. Info Field Tile
| Prop | Value |
|---|---|
| display | flex; align-items:flex-start | gap | 10px |
| width | 1fr of grid (4-col or 3-col; gap 10px) | height | auto |
| padding | 10px 12px |
| background | --bg-surface | border | 1px solid --border-default | border-radius | 10px |
| icon | 16px, semantic per field: Enroll #2563EB · Unit #F97316 · Department #EF4444/#8B5CF6 · Job Station #EF4444 pin · Job Type #10B981 · Joining Date #2563EB · Shift #8B5CF6 · Working Hours #2563EB · Supervisor #64748B |
| label | 12px / 400 / --text-muted, trailing ":" |
| value | 13px / 700 / --text-primary; truncate with ellipsis (overflow hidden) |
States: all N/A (static). Empty value — render "-" in --text-muted.

## M10. Summary Stat Tile (Total / Taken / Remaining)
| Prop | Value |
|---|---|
| display | flex; justify-content:space-between | width | 1fr of 3-col, gap 12px |
| padding | 16px | border-radius | 12px | box-shadow | none |
Variants:
| Tile | BG | Border | Icon (20px, top-left soft square 32px radius 8px) | Number (30px/800) | Label |
|---|---|---|---|---|---|
| Total 43 | #EFF6FF | 1px solid #BFDBFE | calendar #2563EB on #DBEAFE | #1D4ED8 | "Total" 13px --text-muted |
| Taken 19 | #FEFCE8 | 1px solid #FDE68A | calendar-x #D97706 on #FEF3C7 | #0F172A | "Taken" |
| Remaining 24 | #ECFDF5 | 1px solid #A7F3D0 | calendar-check #059669 on #D1FAE5 | #047857 | "Remaining" |
States: N/A (static). Empty — number "0".

## M11. Monthly Overview Mini-Tile
| Prop | Value |
|---|---|
| display | flex; flex-direction:column | width | 1fr of 4-col grid, gap 12px |
| padding | 14px | background | --bg-surface | border | 1px solid --border-default | border-radius | 12px |
| row 1 | label 14px / 500 / --text-secondary left · number 22px / 800 / --text-primary right |
| row 2 | progress bar: height 4px; radius full; track #E2E8F0; fill color per metric: Working #10B981 · Present #10B981 · Absent #EF4444 · Late #F59E0B · Leave #3B82F6 · Movement #8B5CF6 · Weekend #94A3B8 · Holiday #2DD4BF; zero value → 6px colored sliver (min-width 6px) |
States: N/A. Empty — number 0 + sliver.

## M12. Leave Balance Row (dashboard)
| Prop | Value |
|---|---|
| width | 100% | padding | 0 | margin-bottom | 18px (last: 0) |
| row 1 | name 14px / 600 / --text-primary left · fraction "7/9" 14px / 700 / --text-primary right |
| row 2 (margin-top 8px) | A21 progress bar; fill: Casual #10B981 78% · Medical #EF4444 86% · Bereavement fill none (0/0) · LWP fill none (0/20) |
| row 3 (margin-top 6px) | "Taken: n" left · "Remaining: n" right — 12px / 400 / --text-muted |
States: N/A.

## M13. Holiday List Item
| Prop | Value |
|---|---|
| display | flex; justify-content:space-between; align-items:center |
| width | 100% | padding | 16px 20px | background | transparent |
| border | none; border-bottom 1px solid --border-subtle between items (last: none) |
| title | 16px / 700 / --text-primary |
| date row (margin-top 6px) | calendar icon 14px #EC4899 + "05-Aug-2026" 13px / 400 / --text-muted, gap 6px |
| right | A20 pill "National Holiday" (#DBEAFE / #1D4ED8) |
States: Hover — background --bg-surface-alt (optional; default none). Others N/A. Empty list — centered "No holidays found" 14px --text-muted.

## M14. Form Section Header Strip
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 10px |
| width | 100% | height | 44px | padding | 0 14px | margin | 16px 0 12px (first: 0 top) |
| background | #F1F5F9 (dark --bg-surface-alt) | border | none | border-radius | 8px |
| content | A28 step circle + section icon 16px --text-secondary + title 14px / 600 / --text-primary |
States: static N/A. Optional Complete — step circle per A28 Complete.

## M15. From/To Route Group
Grid: columns 1fr 44px 1fr; gap 0 (flush) or 8px; align center.
From input = A11 (blue pin, placeholder "Where from?", label "From" 13px/500 --text-secondary inside top-left as floating micro-label). To input = A11 (orange pin, "Where to?"). Center = A8 swap. States per parts.

## M16. Movement Area Row
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 10px | width | 100% |
| drag handle | 6-dot grip icon 16px --text-muted; cursor grab; Active(dragging) cursor grabbing, row box-shadow --shadow-dropdown, background --bg-surface |
| fieldset input | A11 with floating label ON the border: "Movement Area 1" 12px / 500 / --text-secondary + " *" #EF4444, background --bg-surface behind label text, positioned top:-8px left:12px; inner placeholder "Enter Movement Area 1" with orange pin |
| trailing | A9 add button |
States: input per A10; handle as above; row Removed — fade out 150ms.

## M17. Table Header Cell
| Prop | Value |
|---|---|
| display | table-cell; vertical-align:middle |
| height | 44px | padding | 0 16px |
| background | #F1F5F9 (dark --bg-surface-alt); first cell radius 8px 0 0 8px; last 0 8px 8px 0 |
| border | none |
| font | 11px / 700 / 14px / 0.06em / uppercase | color | --text-muted |
| text-align | left (ACTION/numeric: center) |
States: Sortable (optional) — hover color --text-secondary, cursor pointer, sort arrow 12px; not shown in screenshots: default none.

## M18. Table Data Row / Cell
Row: height 56px; background transparent; border-bottom 1px solid --border-subtle (last row none).
Cell: padding 0 16px; font 14px / 400 / 20px; color --text-secondary; emphasized cells (date, hours) 500 / --text-primary; empty value "-" --text-muted center; STATUS cell = A20 pill; ACTION = eye icon 18px --primary, cursor pointer.
States:
| State | Changes |
|---|---|
| Hover | row background --bg-surface-alt |
| Focus (action icon) | --shadow-focus radius 6px |
| Active | no change |
| Selected | background --primary-soft (if selection exists; default none) |
| Disabled | opacity 0.5 |
| Loading | 3 skeleton rows, bars #E2E8F0 pulse |
| Empty | single full-width cell, padding 48px 0, text "No leaves found" / "No data" 15px / 400 / --text-muted, text-align center |
| Error | inline banner: bg #FEE2E2, text #DC2626, radius 8px |

## M19. Theme Select Trigger (topbar)
| Prop | Value |
|---|---|
| display | inline-flex; align-items:center | gap | 8px |
| height | 38px | padding | 0 12px |
| background | #F8FAFC (dark --bg-surface-alt) | border | 1px solid --border-default | border-radius | 10px |
| dot | 14px circle, background = current --primary, border none |
| label | 14px / 600 / --text-primary |
| chevron | 16px --text-muted |
| cursor | pointer | transition | all 150ms |
States: Hover — border-color #CBD5E1; background --bg-surface. Focus — --shadow-focus. Open — chevron rotate 180deg; border-color --primary; O7 panel anchored. Active — bg --bg-inset. Disabled — opacity .5. Others N/A.

## M20. Application Summary Row
display flex; justify-content:space-between; width 100%; padding 0; row gap 10px.
Left: icon 16px --text-muted + label 13px / 400 / --text-secondary, gap 8px. Right: value 13px / 700 / --text-primary; text-align right.
Instances: Duration "0h" · Transport "Not Selected" · Night Stay "No" · Vehicles "0" · Attachments "0". States: value updates live; no interactive states (N/A). Empty — show 0 / "Not Selected", never blank.

## M21. Dropdown Menu Item (shared: theme picker, profile menu, selects)
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 10px |
| width | 100% | height | 40px | padding | 0 12px |
| background | transparent | border | none | border-radius | 8px |
| font | 14px / 500 / 20px | color | --text-primary (profile menu items: --text-secondary) |
| cursor | pointer | transition | background 120ms |
States:
| State | Changes |
|---|---|
| Hover | background --bg-inset |
| Focus-visible | background --bg-inset; box-shadow --shadow-focus inset optional (or ring) |
| Active | background #E2E8F0 |
| Selected | trailing check icon 16px --primary (theme picker); no bg change |
| Disabled | opacity 0.5; cursor not-allowed |
| Danger variant (Log Out optional) | hover: background #FEF2F2; color #DC2626 |
| Error/Loading/Empty | N/A |

---

# PART 4 — ORGANISMS

## O1. Card (base container — parent of every card)
| Prop | Value |
|---|---|
| display | block (or flex column) |
| width | per grid | height | auto |
| padding | 0 (children pad themselves) or 20px for simple cards |
| margin | 0 (grid gap 20px handles spacing) |
| background | --bg-surface |
| border | none (dark: 1px solid --border-default) |
| border-radius | 16px |
| box-shadow | --shadow-card (dark: none) |
| overflow | hidden (so blue headers clip to radius) |
| transition | background-color 200ms, border-color 200ms (theme switch) |
States: Hover/Focus/Active/Selected/Disabled — N/A (cards are static containers). Loading — internal skeletons. Empty — internal empty states (M18 Empty pattern).

## O2. Blue Panel Header (shared)
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 10px |
| width | 100% | height | 50px | padding | 0 20px |
| background | --banner-grad (linear-gradient 90deg #1E3A8A → #2563EB) |
| border | none | border-radius | 16px 16px 0 0 (inherits card clip) |
| icon | 18px #FFFFFF | title | 16–18px / 700 / #FFFFFF |
| right (optional) | chevron button 28px, transparent, icon white; hover bg rgba(255,255,255,.12) |
States: static; N/A. Recolors with theme accent (gradient built from primary-900→primary-600 of active theme).

## O3. Sidebar
| Prop | Value |
|---|---|
| display | flex; flex-direction:column | position | fixed left 0 top 0 |
| width | 268px | height | 100vh | padding | 0 |
| background | --bg-surface | border-right | 1px solid --border-default | box-shadow | none |
| z-index | 40 | overflow | nav region overflow-y:auto |
Stack: A1 logo (60px) → A12 search (margin 16px 16px 8px) → nav list (M1/M2, item gap 2px) → flex spacer → M3 footer card.
States: Collapsed (hamburger) — width 0 or 72px icon-rail (not shown; implement hide: transform translateX(-100%), transition 200ms). Mobile — overlay drawer + scrim rgba(15,23,42,.5).

## O4. Topbar
| Prop | Value |
|---|---|
| display | flex; align-items:center | gap | 8px |
| position | sticky top 0 | width | 100% | height | 60px | padding | 0 20px |
| background | --bg-surface | border-bottom | 1px solid --border-default | box-shadow | none | z-index | 30 |
Left: A6 hamburger → A27 breadcrumb (inner pages only; Dashboard: none). Right (margin-left auto): A6 sun/moon → A6 star (inner pages only) → M19 theme trigger.

## O5. Theme Picker Dropdown
| Prop | Value |
|---|---|
| position | absolute; top calc(100% + 6px); right 0 |
| width | 160px | padding | 8px | gap | 2px |
| background | --bg-surface | border | 1px solid --border-subtle (dark --border-default) | border-radius | 12px |
| box-shadow | --shadow-dropdown | z-index | 50 |
| items | M21, each: 14px dot (Green #059669 · Blue #2563EB · Purple #8B5CF6 · Red #EF4444 · Orange #F97316 · Emerald #10B981 · Cyan #06B6D4 · Pink #EC4899) + name; Selected: trailing ✓ 16px --primary |
Open/Close: fade+scale 120ms (opacity 0→1, scale .98→1, transform-origin top right). Dismiss: outside click / Esc.

## O6. Profile Menu (popover)
| Prop | Value |
|---|---|
| position | absolute; bottom calc(100% + 8px); left 12px |
| width | 250px | padding | 8px |
| background | --bg-surface | border | 1px solid --border-subtle | border-radius | 12px | box-shadow | --shadow-dropdown | z-index | 50 |
Header row: padding 8px 12px 12px; A2 avatar 40px + [name 14px / 700 / --text-primary; email 12px / 400 / --text-muted "md.sajed@neoscoder.com"]; A23 divider below.
Items (M21): My Profile · Organogram · Change Password → divider → Log Out.
Open/Close animation as O5 (origin bottom left).

## O7. Data Table (organism)
Wrapper: inside O1 card; padding 12px 20px 20px; table width 100%; border-collapse separate; border-spacing 0.
Header = M17 row. Body = M18 rows. All states per M17/M18 (incl. Loading skeleton, Empty, Error).
Instances:
- Attendance Details: SL · DATE · IN TIME · OUT TIME · STATUS(pill) · MOVEMENT REASON · OFFICE HOURS ("05h 08m") · REMARKS · ACTION(eye). Zero-time rows show "00:00:00".
- Leave Applications: # · LEAVE TYPE · DATES · REASON · STATUS · ACTIVE/INACTIVE · ACTIONS. Screenshot state: Empty ("No leaves found").
- Leave Balances (mini): TYPE · TOTAL · TAKEN · REMAINING; value colors: TOTAL #2563EB 600 · TAKEN #2563EB 600 (amber acceptable #B45309) · REMAINING #059669 600; any 0 remaining → #DC2626 600 (Bereavement row fully red where 0/0/0).

## O8. Filter Bar (Leave Applications)
display flex; gap 12px; align-items:center; width 100%; padding 0 0 16px.
Label above: "Filter By Date *" 13px/600 + red asterisk. Parts: A13 range input flex-grow 1 · A12-style search "Search by reason..." width 220px (white bg, 1px border variant) · A17 status select width 140px value "Pending". States per atoms.

## O9. Dashboard Page composition
Content area: margin-left 268px; padding 28px; background --bg-app; min-height 100vh.
1. Heading: display style + caption "Here's your overview for Aug 26 - Sep 25, 2026" (margin-top 6px); block margin-bottom 24px.
2. Stat row: grid 4 cols, gap 20px → M4 ×4.
3. Main row (margin-top 24px): grid columns ~1fr 1.05fr 0.9fr, gap 20px:
   a. My Requests card: M5 band header (inbox tile, arrow A7) → body min-height 220px → inset counter: background --bg-inset; radius 12px; margin 20px; padding 16px; contents: micro-label "MY REQUESTS" with 14px icon + number 24px/800 --text-primary + watermark user-icon 56px at 8% opacity right → A23 divider → A24 link centered, padding 14px.
   b. Attendance Heat Map card: M5 header (purple activity tile; subtitle "Monthly overview - Aug 26 - Sep 25, 2026") → M6 grid centered (padding 8px 20px 12px) → A22 legend rows (padding 0 20px 20px).
   c. Right stack (gap 20px): Favourites card — outer O1 padding 20px; inner panel: background --bg-surface; border 1px solid --border-default; radius 12px; padding 28px; text-align center; contents: 44px soft-blue square (#DBEAFE radius 10px) with star #2563EB → "Favourites" 15px/700 --text-primary (margin-top 12px) → caption 13px --text-muted (margin-top 4px). Empty state IS the default. Then My Leave Balance card: M5 header (purple home tile, subtitle "Available leave days") → M12 rows ×4 (padding 4px 20px 20px).
4. Holidays card (full width, margin-top 24px): M5 header (blue calendar tile, subtitle "Holiday list for the year") → M13 items.

## O10. Attendance Page composition
Grid: columns ~1.35fr 1fr, gap 20px.
Left card: O2 header "Attendance" → M8 navigator → weekday header row (7 cols gap 6px, padding 0 20px) → M7 calendar grid (6 rows, gap 6px, padding 8px 20px) → A22 legend + Unprocessed dot #0E7490 (padding 0 20px 20px).
Right column (gap 20px):
- Profile banner card: background --banner-grad; radius 16px; padding 16px 20px; A2 48px + name 16px/700 #FFF + role/org rows 12px rgba(255,255,255,.85) with 12px icons + right chevron 20px #FFF; below (white area padding 16px 20px): M9 tiles grid 3×2 gap 10px + Supervisor tile.
- Monthly Overview card: O2 header → M11 grid 4×2 gap 12px padding 16px 20px. Values: Working 17 · Present 15 · Absent 2 · Late 4 · Leave 0 · Movement 0 · Weekend 6 · Holiday 0.
Full-width below: Attendance Details card: O2 header → O7 table.

## O11. Apply for Leave Page composition
Grid: columns ~1.35fr 1fr, gap 20px.
Left stack (gap 20px): profile banner (as O10) + M9 grid 4×2 → M10 tiles row (Total 43 · Taken 19 · Remaining 24) → Leave Balances card: header title 15px/700 padding 16px 20px → O7 mini table.
Right (sticky top 80px): Apply for Leave card, padding 24px: title 18px/700 → field stack gap 16px: label+A17 "Select leave type" → 2-col (gap 12px) A13 Start / A13 End → label+A18 reason → A23 divider (margin 20px 0 16px) → A4 primary full-width "＋ Apply for Leave" (Disabled until all required fields valid → then Default).
Bottom full-width card: title "Leave Applications" 17px/700 padding 20px → O8 filter bar → O7 table (Empty state shown).

## O12. TA/DA Application Page composition
Grid: columns ~1fr 340px, gap 20px.
Form card: O2 header (doc icon, "TA/DA Application") → padding 20px:
- M14 strip "1 · Travel Details" → M15 From/To → M16 movement row (margin-top 12px) → 5-col row gap 12px (margin-top 12px): A13 Start Date · A13 End Date · A14 Start Time (blue, "08 : 00 AM") · A14 End Time (orange, "05 : 00 PM") · Duration readonly A11 (blue timer icon, value "0 hours", state Read-only) → 3-col row gap 12px (margin-top 12px): A17 "Select Purpose" (briefcase) · A17 "Select Transport Category" (car) · A19 group "Night Stay?" (No checked).
- M14 strip "2 · Transport Expenses" → 3-col row gap 12px: A17 "Select Vehicle Type" (car, spans wider ~1.4fr) · A15 Amount (green icon) · A3 "＋ Add Transport Expense" (width 100% of cell). Added rows: repeat as list items with trailing delete icon-button (18px trash #EF4444; hover bg #FEE2E2) — pattern, not in screenshot.
- M14 strip "3 · Travel Expenses" → 6-col grid gap 12px: A15 ×6 (Own DA green · Other DA green · Own Hotel purple · Other Hotel orange · Courier Cost green · Other Cost red) → A16 Remarks (margin-top 12px).
- M14 strip "4 · Attachments" → row gap 12px: A5 "Select Attachment Type" + A3 "Upload File". Uploaded chip pattern: pill bg --bg-inset, file icon, name 13px, × remove.
Summary card (sticky top 80px): O2 header "Application Summary" → padding 16px 20px: M20 rows ×5 → "Completion Status" 13px / 700 / #059669 (margin 16px 0 10px) → A29 list ×4 (Travel Details · Transport · Expenses · Attachments) → A4 "✓ Submit Application" (margin-top 18px; Disabled until all A29 complete).

---

# PART 5 — MASTER STATE MATRIX

Legend: ● full spec above · ○ no visual change · — N/A.
| Component | Hover | Focus | Active | Selected/Checked | Disabled | Error | Loading | Empty |
|---|---|---|---|---|---|---|---|---|
| A3/A4 Primary btn | ● | ● | ● | — | ● | — | ● | — |
| A5 Outline btn | ● | ● | ● | — | ● | — | ○ | — |
| A6 Icon btn | ● | ● | ● | ● star | ● | — | — | — |
| A7–A9 small btns | ● | ● | ● | — | ● | — | — | — |
| A10–A18 inputs | ● | ● | =focus | — | ● | ● | — | placeholder |
| A19 Radio | ● | ● | — | ● | ● | ● | — | — |
| A20 Pill | — | — | — | — | — | — | — | hide |
| A21 Progress | — | — | — | — | — | — | ○ | 0-width |
| A24 Link | ● | ● | ● | — | ● | — | — | — |
| A27 Breadcrumb link | ● | ● | — | current=● | mid=muted | — | — | — |
| M1/M2 Nav item | ● | ● | ● | ● | ● | — | — | — |
| M3 User card | ● | ● | ● open | — | — | — | — | — |
| M4 Stat card | ○ | — | — | — | — | — | skeleton | "0" |
| M6 Heat cell | ○ | — | — | today ring | — | — | — | gray cell |
| M7 Calendar cell | ○ | — | — | today ring | — | — | — | bordered white |
| M8 Navigator | ● | ● | ● | — | ● at limits | — | — | — |
| M18 Table row | ● | ● icon | ○ | ● | ● | ● banner | ● skeleton | ● message |
| M19 Theme trigger | ● | ● | ● | open ● | ● | — | — | — |
| M21 Menu item | ● | ● | ● | ● check | ● | — | — | — |
| O5/O6 popovers | — | trap | — | — | — | — | — | — |

Global keyboard: every interactive element gets focus-visible ring --shadow-focus; Esc closes popovers; Enter/Space activates.

---

# PART 6 — CSS VARIABLE SHEET (paste-ready)

```css
:root{
  --bg-app:#F1F5F9;--bg-surface:#FFFFFF;--bg-surface-alt:#F8FAFC;--bg-inset:#F1F5F9;
  --border-default:#E2E8F0;--border-subtle:#EEF2F6;
  --text-primary:#0F172A;--text-secondary:#475569;--text-muted:#94A3B8;--text-disabled:#CBD5E1;
  --primary:#2563EB;--primary-strong:#1D4ED8;--primary-pressed:#1E40AF;
  --primary-soft:#EFF6FF;--primary-soft-border:#BFDBFE;--primary-disabled:#93C5FD;
  --banner-grad:linear-gradient(90deg,#1E3A8A,#2563EB);
  --success:#10B981;--success-soft:#D1FAE5;--success-text:#059669;
  --warning:#F59E0B;--warning-soft:#FEF3C7;--warning-text:#B45309;
  --warning-alt:#F97316;--warning-alt-soft:#FFEDD5;--warning-alt-text:#C2410C;
  --danger:#EF4444;--danger-soft:#FEE2E2;--danger-text:#DC2626;
  --info:#3B82F6;--info-soft:#DBEAFE;--info-text:#1D4ED8;
  --movement:#8B5CF6;--movement-soft:#EDE9FE;--movement-text:#6D28D9;
  --weekend:#6B7280;--weekend-soft:#F1F5F9;--weekend-text:#64748B;
  --holiday:#2DD4BF;--holiday-soft:#CCFBF1;--holiday-text:#0D9488;
  --nodata:#E5E7EB;--unprocessed:#0E7490;
  --grad-green:linear-gradient(135deg,#34D399,#10B981);
  --grad-blue:linear-gradient(135deg,#60A5FA,#3B82F6);
  --grad-purple:linear-gradient(135deg,#A78BFA,#8B5CF6);
  --grad-orange:linear-gradient(135deg,#FBBF24,#F59E0B);
  --radius-sm:6px;--radius-md:8px;--radius-lg:12px;--radius-xl:16px;--radius-full:9999px;
  --shadow-card:0 1px 3px rgba(15,23,42,.06),0 1px 2px rgba(15,23,42,.04);
  --shadow-dropdown:0 10px 30px rgba(15,23,42,.12);
  --shadow-focus:0 0 0 3px rgba(37,99,235,.25);
  --font:'Inter','Public Sans',-apple-system,'Segoe UI',sans-serif;
  --sidebar-w:268px;--topbar-h:60px;
  --transition:all 150ms ease;
}
[data-theme="dark"]{
  --bg-app:#0B0F17;--bg-surface:#0F1420;--bg-surface-alt:#141B2A;--bg-inset:#131A28;
  --border-default:#1E293B;--border-subtle:#1A2332;
  --text-primary:#F8FAFC;--text-secondary:#CBD5E1;--text-muted:#64748B;--text-disabled:#334155;
  --primary-soft:rgba(37,99,235,.15);
  --shadow-card:none;--shadow-dropdown:0 10px 30px rgba(0,0,0,.5);
}
```

---

# PART 7 — COMPONENT INVENTORY (build checklist)

Atoms (A1–A29): Logo Block · Avatar · Primary Button · Full-Width Primary · Outline Button · Icon Button · Circular Soft Button · Swap Button · Add Button · Text Input · Icon Input · Search Input · Date Input · Time Input · Number Stepper · Textarea · Select · Combobox · Radio · Status Pill (8 variants) · Progress Bar · Legend Dot · Divider · Link · Gradient Icon Tile · Soft Icon Tile · Breadcrumb · Step Circle · Completion Radio.

Molecules (M1–M21): Nav Item · Nav Child Item · Sidebar User Card · Stat Card · Card Header · Heat Map Cell · Calendar Cell · Month Navigator · Info Field Tile · Summary Stat Tile · Overview Mini-Tile · Leave Balance Row · Holiday Item · Section Strip · From/To Group · Movement Area Row · Table Header Cell · Table Row · Theme Trigger · Summary Row · Menu Item.

Organisms (O1–O12): Card Base · Blue Panel Header · Sidebar · Topbar · Theme Picker · Profile Menu · Data Table · Filter Bar · Dashboard · Attendance Page · Leave Page · TA/DA Page.

---

# PART 8 — DESK PAGE PATTERN v3 (L&D Manage pages, Nov 2026)

Applies to: Enrollment, Certificates, Library, Engagement, Training Needs Analysis. It replaces the earlier desk frame (hero with a stats row, plus a left "Needs attention" panel and pill tabs) on these pages. Code lives in `PageHero.svelte`, `learn/pill.ts` (`mainTab`, `mainCount`, `pill`, `SEG`/`seg`) and each page's route file.

PRINCIPLES
1. **One header, one tab row.** The hero holds only the title, eyebrow and one sentence. Below it there is exactly one row of main tabs. Never stack a second tab bar under it.
2. **Square and edge to edge.** A page's own tables, lists and grids touch both side edges of the panel. They have no corner radius and lines only above and below.
3. **Actions sit at the row edge.** The page's main action is a full-height square block at the far right of the tab row. A row's paired actions are one joined square pair.
4. **Confirm in place.** Destructive or bulk actions confirm inline. Do not use browser `confirm()`: the embedded browser can block it, and the action then silently never runs.
5. **Training ≠ course.** A *training* is live, run in batches; a *course* is e-learning. Labels, columns and sections never use one word for the other.

## P1. Page frame
| Property | Value |
|---|---|
| structure | `PageHero` (title · eyebrow · sub) → panel `-mt-12 overflow-hidden rounded-b-xl bg-surface` → `section.min-w-0 p-6 pt-6` |
| hero stats | none (no stats row) |
| hero sub | one sentence, ≤ 110 characters |
| left panel | none (the AmberPanel / attention column is removed) |
| section padding | 24px all sides (`p-6`); every edge-to-edge child cancels it with `-mx-6` |

## P2. Main tab row
| Property | Value |
|---|---|
| container | `nav.-mx-6 flex flex-wrap items-stretch border-b border-border-default` |
| tab (`mainTab(on)`) | inline-flex · height 56px · padding 0 16px · font 12px / 600 · radius 0 · border-bottom 3px |
| tab default | color `--text-secondary` · border-bottom transparent · hover bg `--bg-inset` |
| tab selected | bg `--primary-soft` · color `--primary` · border-bottom `--primary` |
| icon | 16px lucide, margin-right 4px, before the label |
| count (`mainCount(on)`) | after the label and a "·" separator; selected `text-primary/70`, else `--text-muted`; omitted when there is nothing to count |
| as links | each tab is an `<a>` to `?view=` / `?tab=` / `?status=`, so the address names the tab |
| focus | ring `--shadow-focus` |

**Staged variant (TNA).** The tabs are the cycle's stages, each with a 20px step circle: a number, a check when done, or a lock when not reached (muted, with the reason as the title). The **open stage expands in place**: its label sits in a `--primary-soft` block, followed by its views as `mainTab`s on a `primary-soft/40` background. A stage with one view stays a single tab. There is no second row of views.

## P3. Primary action (row edge)
| Property | Value |
|---|---|
| placement | last child of the tab row, `margin-left:auto` (far right) |
| size | height 56px (the row's height) · padding 0 20px · radius 0 · margin 0 |
| style | bg `--primary` · color white · font 14px / 600 · leading 16px icon · hover `--primary` at 90% |
| per tab | the button follows the open tab (Add gift / Add question…); hidden on tabs with no add action |
| bulk action | the same block, for example Release all; it confirms in place (P7) |
| neighbours | square controls of the same row, each with a 1px `border-l` divider: a 56px gear (settings), and a dropdown `select` 56px high with radius 0 |

## P4. Alert strip (replaces the attention panel)
| Property | Value |
|---|---|
| use | only for problems that need action, for example a certificate whose details no longer match its verification code, or a gift out of stock. Counts and to-dos go on the tab's count instead |
| layout | full-width row directly under the tab row: `-mx-6 px-6 py-2.5 border-b` |
| style | bg `--danger-soft` · color `--danger-text` · font 14px / 500 · hover underline |
| behaviour | the whole strip is a link or button that opens the item |

## P5. Edge-to-edge data (tables, lists, cell grids, empty states)
| Property | Value |
|---|---|
| wrapper | `-mx-6 overflow-x-auto border-y border-border-default` (table) · `-mx-6 divide-y border-y` (list) · `-mx-6 grid gap-px border-y bg-border-default` (cell grid, children `bg-surface`) |
| radius | 0 |
| margin | 16px above when it follows filters or a search bar (`mt-4`); 0 at the sides |
| empty state | `-mx-6 border-y border-dashed p-6 text-center text-sm text-text-muted` |
| scope | only the page's own top-level data. Anything nested inside another box or column stays rounded and inset: a batch's people lists, editors, import panels, side-by-side breakdowns |
| exception | **catalogue cards** (Library item cards) keep their rounded, bordered, shadowed card style and their gaps |

## P6. Joined action pair (row actions)
| Property | Value |
|---|---|
| container | `span.flex` · gap 0 · margin 0 |
| each button | height 44px · padding 0 20px · font 14px / 600 · radius 0 · 1px border |
| order | **primary first (left), secondary right**: Approve · Reject, Release · Reject, Move session · Keep the date |
| primary | bg `--primary` · border `--primary` · color white · hover 90% |
| secondary | bg `--bg-surface` · border `--border-default` · color `--text-secondary` · hover bg `--bg-inset`; text `--danger` for Reject |
| alongside | a 32px icon button (for example Preview) may sit before the pair |

## P7. In-place confirm
| State | Spec |
|---|---|
| Default | the action button |
| Confirming | the button is replaced in the same spot by a question ("Release all 5?") 12px `--text-secondary`, a primary or danger "Yes, …" and a "Cancel" (or "Keep") |
| Done | short status line (`role="status"`) or the list updates |
| Never | `window.confirm` / `alert` |

## P8. Filters inside a view
| Variant | Spec |
|---|---|
| quiet links (preferred under a tab row) | `flex gap-4 text-xs`; selected 600 `--text-primary`, others `--text-muted`, hover `--text-primary`; count in brackets: "Waiting for HR (7)" |
| segmented (`SEG` / `seg`) | for compact on/off filters inside a panel: 40px track `--bg-inset` radius 8px, selected segment `--bg-surface` with a shadow |
| rule | a filter must never look like a tab bar; at most one filter row per view |

## P9. Search and filter row
Search input (A12 style) at `flex-1`, optional selects at fixed widths, gap 12px. It sits inside the section padding, not edge to edge. The data under it uses P5 with `mt-4`.

## P10. Training and course vocabulary (L&D)
| Term | Means | Where |
|---|---|---|
| Training | a live, scheduled session run in batches | MDP "Your training skills" column; Plan › Trainings; Calendar rows; Delivery report |
| Course | an e-learning course | MDP "Course" column; Plan › E-learning courses; Learn › Courses |
| Budget | covers trainings and courses | Calendar budget panel ("Training or course" allocations) |

## P11. State matrix additions
| Component | Hover | Focus | Active | Selected | Disabled | Empty |
|---|---|---|---|---|---|---|
| P2 Main tab | ● bg inset | ● ring | ○ | ● primary-soft + 3px bar | locked stage = muted + lock | count hidden |
| P3 Row-edge action | ● 90% | ● ring | ○ | — | hidden when not available | — |
| P4 Alert strip | ● underline | ● ring | ○ | — | — | not rendered |
| P5 Edge data | row hover per M18 | ● | ○ | ● | ● | ● dashed empty row |
| P6 Joined pair | ● | ● ring | ○ | — | ● | — |
| P7 Confirm | ● | ● | ○ | — | — | — |

Inventory additions (Part 7): Page Frame · Main Tab Row (incl. staged) · Row-Edge Action · Alert Strip · Edge-to-Edge Data · Joined Action Pair · In-Place Confirm · View Filter.
