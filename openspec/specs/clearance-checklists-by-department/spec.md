# clearance-checklists-by-department Specification

## Purpose
Lets the System Admin give an employee department its own version of a clearance checklist, either added to the global list or replacing it, so that leavers from different departments get the checks that fit them.

## Requirements

### Requirement: Department lists per clearance
The Clearance checklists tab SHALL show the HRIS's existing departments (from the HRIS department master, plus any department on an employee record) above the clearances. Departments SHALL NOT be created, renamed or deleted here; they are managed in their own part of the HRIS. The admin SHALL be able to pick a department and, after confirming in place, put it back on the global list for every clearance at once. With a department picked, each clearance SHALL show either that it uses the global list, with a button to give the department its own list, or the department's list with its mode ("Add to global" or "Replace global"), its items (with the same add, rename, reorder and remove controls as the global list), and a way to go back to the global list. A new department list SHALL start as "Add to global" with no items. A department with no list on any clearance behaves exactly like having no department entry.

#### Scenario: Add a department list
- **WHEN** the admin picks "Sales", gives IT a Sales list, keeps "Add to global", adds "CRM access removed" and saves
- **THEN** with Sales picked, IT shows that list while Store says Sales leavers get the global list, and this is still so after a reload

#### Scenario: Existing departments only
- **WHEN** the admin opens the tab
- **THEN** the departments from the HRIS master and from employee records are listed, and there is no way to add a new one

### Requirement: Checklist chosen by the employee's department
When HR accepts a case, each clearance SHALL take its items as follows:
- if a list exists for the employee's department (compared without regard to upper or lower case or extra spaces), "Add to global" SHALL give the global items followed by the department's items, and "Replace global" SHALL give only the department's items;
- otherwise it SHALL take the global list.

A label that appears more than once SHALL be kept once. Cases already accepted SHALL keep their checklist.

#### Scenario: Add mode
- **WHEN** IT's global list has 2 items, Sales has "Add to global" with "CRM access removed", and HR accepts a Sales employee
- **THEN** that case's IT checklist has the 2 global items followed by "CRM access removed"

#### Scenario: Replace mode
- **WHEN** Admin's Production list is "Replace global" with Helmet and Boots, and HR accepts a Production employee
- **THEN** that case's Admin checklist has only Helmet and Boots

#### Scenario: No department list
- **WHEN** HR accepts an employee from a department that has no list for Store
- **THEN** that case's Store checklist is the global Store list

#### Scenario: Name matching
- **WHEN** the list is named "sales " and the employee's department is "Sales"
- **THEN** the Sales list is used

#### Scenario: Duplicate label
- **WHEN** the global list and the Sales "Add to global" list both contain "ID card"
- **THEN** the case's checklist contains "ID card" once

### Requirement: Validation and restore
Saving SHALL be refused, with the row marked, when any list has an empty or duplicate label, when a department name is empty, or when the same department appears twice for one clearance. "Restore defaults" SHALL remove every department list and restore the global starter lists. Removing a department list SHALL make that department use the global list for cases accepted afterwards.

#### Scenario: Duplicate department
- **WHEN** the admin adds "Sales" twice to IT and saves
- **THEN** nothing is saved and the second Sales list shows an error

#### Scenario: Restore
- **WHEN** the admin chooses "Restore defaults"
- **THEN** no clearance has department lists, and each global list is the starter list

### Requirement: Earlier saved checklists still load
A checklist saved before department lists existed (one plain list per clearance) SHALL load as that clearance's global list with no department lists.

#### Scenario: Old saved value
- **WHEN** the saved settings hold IT as a plain list of 3 items
- **THEN** the tab shows IT's global list with those 3 items and no department lists
