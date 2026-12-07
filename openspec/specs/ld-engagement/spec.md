# ld-engagement Specification

## Purpose
Adds the engagement layer: a points rewards shop with approved redemptions, and the FAQ, circulars and quotes that the L&D Admin manages and learners see.

## Requirements

### Requirement: Engagement admin page
The Manage panel SHALL include Engagement with tabs Rewards, Redemptions, FAQ, Circulars and Quotes. On it the admin SHALL be able to add, edit, activate or deactivate, and delete:
- gifts (name, description, image, stock, points);
- FAQ entries (question, answer, order);
- circulars (title, body, category, audience by department, designation or everyone, optional link);
- quotes (text, author).

#### Scenario: Deactivate a gift
- **WHEN** the admin deactivates a gift
- **THEN** it no longer appears in the learner rewards shop

### Requirement: Redemption
In Achievements › Points & rewards, the learner SHALL see the active gifts. A learner with enough available points SHALL be able to request a gift. A pending request SHALL hold its points. In the Redemptions tab:
- an admin approval SHALL deduct the points and reduce the stock;
- an admin rejection with a reason SHALL release the held points.

The learner SHALL see each redemption's status.

#### Scenario: Not enough points
- **WHEN** the learner has 80 points available and a gift needs 150
- **THEN** its Redeem action is disabled with "Needs 70 more points"

#### Scenario: Approve
- **WHEN** the admin approves a 150-point redemption
- **THEN** the learner's redeemed total rises by 150 and the gift's stock falls by one

#### Scenario: Out of stock
- **WHEN** a gift's stock is 0
- **THEN** learners cannot request it

### Requirement: Notices, FAQ and quotes for learners
The learner Library page SHALL have:
- a Notices tab showing the active circulars addressed to the acting person (by department or designation, or to everyone), newest first, filterable All or Circulars;
- an FAQ tab with the active entries in order.

The learner dashboard SHALL show one active quote, changing daily.

#### Scenario: Targeted circular
- **WHEN** a circular is addressed to the Sales department
- **THEN** a Sales learner sees it and a Finance learner does not

### Requirement: Library favorites
The learner Library tab SHALL show the library items available to the acting person. The learner SHALL be able to mark items as favorites and filter by Favorites or All. Favorites SHALL be kept per person.

#### Scenario: Favorite
- **WHEN** the learner stars an item and selects Favorites
- **THEN** that item is listed
