## ADDED Requirements

### Requirement: Sticky bar breaks out of main padding when stuck

The system SHALL apply a negative horizontal margin to the sticky bar when it is in the stuck state, counteracting the parent `<main>` element's 18px horizontal padding. This allows the bar's background and border to extend to the edges of the main canvas (sidebar edge → window edge).

#### Scenario: Bar extends to main canvas edges when stuck
- **WHEN** the sticky bar is in the stuck state
- **THEN** the bar's background and border extend to the left edge of the main canvas (sidebar edge) and the right edge of the main canvas (window edge)

#### Scenario: Bar returns to padded state when not stuck
- **WHEN** the sticky bar is not in the stuck state
- **THEN** the bar returns to its normal card appearance with standard padding, inset from the main canvas edges by 18px

#### Scenario: No visible gap between sidebar and bar when stuck
- **WHEN** the sticky bar is in the stuck state
- **THEN** there is no visible gap between the sidebar's right edge and the bar's left edge

#### Scenario: No visible gap between bar and window edge when stuck
- **WHEN** the sticky bar is in the stuck state
- **THEN** there is no visible gap between the bar's right edge and the window edge
