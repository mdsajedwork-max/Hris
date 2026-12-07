# ui-typography Specification

## Purpose
TBD - created by archiving change use-body-font-for-numbers. Update Purpose after archive.

## Requirements

### Requirement: Numbers use the body font

Numeric text (amounts, dates, employee codes, scores, ranges, counters) SHALL use the same font family as the surrounding body text and SHALL NOT use a monospace font.

#### Scenario: Grade scale ranges
- **WHEN** the grade scale is shown in the appraisal card or admin settings
- **THEN** the ranges (e.g. 4.50–5.00) render in the body font

#### Scenario: Settlement amounts
- **WHEN** the settlement slip or top-sheet shows amounts
- **THEN** the amounts render in the body font

### Requirement: Aligned figures

Figures that stack in columns (settlement amounts, score ranges, tabular dates and codes) SHALL use tabular figures so digits have equal width and columns align.

#### Scenario: Column alignment
- **WHEN** two amounts with different digits are stacked in a column
- **THEN** their digits occupy equal widths and decimals line up

### Requirement: Monospace only for code

Monospace SHALL be used only for colour codes and code snippets on the Design System reference page, and SHALL NOT be used for numbers elsewhere.

#### Scenario: Hex swatch label
- **WHEN** the Design System page lists a colour token such as `#2563EB`
- **THEN** the hex code may render in monospace, while numeric data cells on the same page use the body font
