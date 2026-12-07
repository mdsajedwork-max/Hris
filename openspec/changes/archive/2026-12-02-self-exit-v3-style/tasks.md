## 1. Shared pieces

- [x] 1.1 Add `self-exit/shared/edge.ts` with `EDGE_GRID`, `EDGE_LIST`, `EDGE_BOX` (D3).
- [x] 1.2 Restyle `SettlementStatement`, `ApprovalChain` and `Timeline` to full width (D8). Verify that the desk case views still compile and show the same fields.
- [x] 1.3 Replace `CellGrid` and rounded lists in `StageDetail`, `NoticeList`, `PaymentDetails`, `ClosurePanel`, `ExitTasks`, `ClearanceBoard`, `AssetList`, `HandoverForm`, `NoticeSummary`, `StepYou`, `StepReview` with the edge classes. Verify by search that `self-exit/` no longer imports `CellGrid`.

## 2. Tracker

- [x] 2.1 Turn `AttentionPanel` into a `needsItems()` builder plus full-width rows; no `AmberPanel` (D4).
- [x] 2.2 `TrackerBody`: full-width frame, `needs` / `progress` / `activity` tabs from `?tab=`, default rule, "Update request" row action, overdue-handover `AlertStrip` (D4, D5).
- [x] 2.3 Remove the hero button from `TrackerHeroContent`; restyle the `Tracker` hero to the `PageHero` card (D1).
- [x] 2.4 `WithdrawControl` confirm as a `DecisionBar` pair (D9).

## 3. Form and overview

- [x] 3.1 `SummaryPanel` as a full-width figures strip; apply page frame with the one-tab row, restyled hero, no amber column (D1, D6).
- [x] 3.2 `exit-desk/create`: drop the amber form column and place `SummaryPanel` above the stepper (D6).
- [x] 3.3 Overview on `PageHero` with the Good to know / Your journey tabs and row-end actions; no `GlowCta` (D7).

## 4. Check

- [x] 4.1 Verify by search that the Self exit routes and `self-exit/` components no longer use `AmberPanel`, `GlowCta` or `CellGrid`. Run `npm run check` with 0 errors, then ask the user to test the overview, apply form, tracker (each tab) and an Approval Desk case in the browser against `specs/self-exit-v3-style/spec.md`.
