# ld-invitations-list Specification

## Purpose
Keeps the L&D Invitations outbox usable with hundreds of batches and recipients: a sortable, filterable, paged list of batches and a batch detail that leads with who has and has not started.

## Requirements

### Requirement: Batch list as a table
The Invitations body SHALL list batches as table rows, not cards. Each row SHALL show the training title, kind, a Mandatory or Optional marker, the date sent, recipients invited, a started/not-started bar with the started count, the not-started count, and reminders sent. A row SHALL open the batch at `?batch=<id>`.

#### Scenario: Row opens the batch
- **WHEN** the user clicks the row for "Fire Safety 2026"
- **THEN** the URL becomes `?batch=<that batch id>` and the batch detail is shown

### Requirement: Status tabs
The list SHALL offer tabs Behind (at least one recipient not started), All, and Done (every recipient started), each showing its count under the current filters and search. The default tab SHALL be All.

#### Scenario: Behind tab
- **WHEN** 12 of 340 batches have recipients not started and the user picks Behind
- **THEN** exactly those 12 batches are listed and the Behind tab reads 12

### Requirement: Filters and search
The list SHALL offer a kind filter (Any, Mandatory, Optional), a "Sent within" filter (30 days, 90 days, 12 months, All time; default All time), and a search that matches the training title or any recipient's name or employee ID, case-insensitively.

#### Scenario: Search by person
- **WHEN** the user searches "mitu"
- **THEN** only batches whose recipients include Mitu Das (or whose title contains "mitu") are listed

#### Scenario: Sent within 30 days
- **WHEN** the user picks 30 days
- **THEN** batches sent more than 30 days before today are hidden

### Requirement: Sorting
The Sent, Invited and Not started column headers SHALL sort the list, toggling descending and ascending, and SHALL indicate the active sort to assistive technology. The default sort SHALL be Sent, newest first.

#### Scenario: Sort by not started
- **WHEN** the user clicks the Not started header
- **THEN** the batch with the most recipients not started is first

### Requirement: Paging
The list SHALL show 25 rows per page with the range shown ("1-25 of 340") and previous/next controls. Changing a tab, filter, search or sort SHALL return to page 1. Returning from a batch to the list SHALL keep the tab, filters, search, sort and page.

#### Scenario: Filter resets page
- **WHEN** the user is on page 3 and types a search
- **THEN** page 1 of the matching batches is shown

#### Scenario: Back keeps place
- **WHEN** the user on page 3 of Behind opens a batch and clicks "All invitations"
- **THEN** page 3 of Behind is shown again

### Requirement: Repeat sends
When a training has more than one batch, each of its rows SHALL show "Send N of M", numbered by sent date.

#### Scenario: Second send
- **WHEN** a training was launched and people were added later
- **THEN** its rows read "Send 1 of 2" and "Send 2 of 2"

### Requirement: Batch detail leads with recipients
The batch detail SHALL show, in order: header with the reminder action, figure tiles, recipients, then the email preview and reminder history in a collapsible section closed by default. Recipients SHALL have tabs All, Not started, In progress, Completed with counts, a search by name or employee ID, and 25 rows per page. Choosing a recipient row SHALL render the email preview for that person and open the collapsible section.

#### Scenario: Only not started
- **WHEN** a batch has 800 recipients and the user picks Not started
- **THEN** only recipients with status Not started are listed, 25 per page

#### Scenario: Preview from a row
- **WHEN** the user clicks Mitu Das's row
- **THEN** the email section opens and reads "Dear Mitu Das"

### Requirement: Empty states
The list SHALL say "No invitations yet. They appear here when a training is published with people." when no batch exists, and "Nothing matches." with a "Clear filters" action when filters or search hide every batch.

#### Scenario: Nothing matches
- **WHEN** the search matches no batch
- **THEN** "Nothing matches." and "Clear filters" are shown, and Clear filters restores the default tab, filters and search
