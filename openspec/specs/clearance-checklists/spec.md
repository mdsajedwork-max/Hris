# clearance-checklists Specification

## Purpose
Lets the System Admin set a standard checklist for every clearance department, and lets each department work and adjust that checklist for each departing employee before it releases its clearance.

## Requirements

### Requirement: Checklist templates per clearance
Exit Settings SHALL have a "Clearance checklists" tab that lists every clearance in the catalog, each with an ordered list of item labels. The System Admin and the Super Admin SHALL be able to add, rename, move up or down, and remove items. Saving SHALL reject an empty label and a duplicate label within the same clearance. "Restore defaults" SHALL bring back the shipped lists. Saved templates SHALL persist across reloads.

#### Scenario: Admin adds an item
- **WHEN** the System Admin adds "VPN token returned" to IT and saves
- **THEN** the IT template lists it, and it is still there after a reload

#### Scenario: Invalid item
- **WHEN** the admin saves a clearance list with an empty label or the same label twice
- **THEN** nothing is saved and the row shows an error

#### Scenario: Restore defaults
- **WHEN** the admin chooses "Restore defaults" on the tab
- **THEN** every clearance shows its shipped list again

### Requirement: Shipped starting lists
The shipped templates SHALL be:
- Admin: today's asset list.
- IT: "Email and login ID disabled" and "Other system access revoked".
- Every other internal clearance: at least one starter item.
- Distributor: no template.

#### Scenario: IT default
- **WHEN** the templates are at their defaults
- **THEN** IT lists "Email and login ID disabled" and "Other system access revoked"

### Requirement: Checklist copied into each case
When HR accepts a resignation, each clearance on the case SHALL receive its own copy of its current template, with every item unticked. Later template edits SHALL NOT change clearances that already exist on a case.

#### Scenario: Copy at acceptance
- **WHEN** HR accepts a case while the Store template has 3 items
- **THEN** that case's Store clearance has those 3 items, all unticked

#### Scenario: Template edited later
- **WHEN** the admin removes an item from the Store template after that case was accepted
- **THEN** the case's Store checklist still has the item

### Requirement: Department adjusts the checklist for an employee
The department that owns a clearance SHALL be able to:
- tick and untick each item;
- add an item with a label;
- remove an item;
- enter an optional damage value (৳, at least 0) on an item.

Adding and removing items SHALL each add an entry to the case history naming the department and the item. Once the clearance is released, the checklist SHALL be read-only.

#### Scenario: Add an item for one employee
- **WHEN** IT adds "Return the VPN token" on Rakib Hasan's case
- **THEN** only that case's IT checklist has the item, and the case history says IT added it

#### Scenario: Remove an item
- **WHEN** Store removes "Uniform returned" for an employee who never had a uniform
- **THEN** the item leaves that case's checklist, and the history records the removal

#### Scenario: Released is read-only
- **WHEN** a clearance has been released
- **THEN** its items show as a read-only list with ticks and damage values

### Requirement: Release rule
Releasing a clearance as "Cleared" SHALL require every item on its checklist to be ticked. Otherwise the release SHALL be refused, with a message naming how many items are open. Releasing as "Cleared with dues" or "Rejected" SHALL be allowed with open items, using the comment those results already require.

#### Scenario: Open items block Cleared
- **WHEN** Canteen chooses Cleared with 1 item unticked
- **THEN** the release is refused with "1 item is still open"

#### Scenario: Dues with open items
- **WHEN** Admin chooses Cleared with dues, with an item unticked, and gives a comment and an amount
- **THEN** the clearance is released with dues

### Requirement: Item damage counts toward dues
Damage values entered on checklist items SHALL count toward the clearance's dues head in the settlement estimate, in the same way Admin asset damage counts today.

#### Scenario: Damage on an Admin item
- **WHEN** Admin records ৳2,000 damage on "Laptop"
- **THEN** the settlement estimate's asset damage deduction includes ৳2,000

### Requirement: Every internal clearance has a desk
Department Desk SHALL offer lanes for Admin, Store, Canteen, AEFPS and Legal, in addition to IT, Accounts, RSM/ASM and Sales Admin. Legal's lane SHALL work both the Legal clearance and the Director nomination withdrawal clearance. Each new lane SHALL show its waiting items under "Needs you", its cases, and a panel with the checklist and the release decision. The lanes SHALL be selectable in the Dev simulator, SHALL be counted in the Department Desk sidebar badge, and SHALL be part of the Super Admin default-lane choice. Supervisor and Head of Department checklists SHALL be worked on Team Exits.

#### Scenario: Canteen lane
- **WHEN** the user acts as Canteen and opens Department Desk
- **THEN** "Needs you" lists the open Canteen clearances, and opening one shows its checklist and the release decision

#### Scenario: Legal works two clearances
- **WHEN** a case belongs to a nominated director
- **THEN** Legal's case view shows both the Legal and the Director nomination withdrawal checklists, each released on its own

#### Scenario: Supervisor checklist
- **WHEN** a Supervisor opens a case's clearance step on Team Exits
- **THEN** the Supervisor and Head of Department clearances each show their checklist above the release decision

### Requirement: Existing department panels keep their extras
IT SHALL work its checklist and its optional gadget damage value, and SHALL have no separate hardcoded checks. Accounts SHALL keep its due and payable lines, and RSM/ASM SHALL keep its distributor-letter verification, each with the checklist shown above.

#### Scenario: IT release
- **WHEN** IT ticks both default items and releases as Cleared
- **THEN** the clearance is released, and the case keeps the ticked items in place of the old checks

### Requirement: Employee sees what is still open
The employee's tracker SHALL list, for each clearance with open items, the items still unticked, replacing the Admin-only asset list.

#### Scenario: Items to bring back
- **WHEN** Admin's "ID card" and Store's "Issued stock returned" are unticked
- **THEN** the tracker shows both, each under its department
