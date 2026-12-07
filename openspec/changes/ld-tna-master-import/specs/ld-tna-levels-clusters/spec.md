## MODIFIED Requirements

### Requirement: Group rules
A cluster SHALL be defined by a rule with five optional conditions: Department, Employment type, Designation, Category and Location. Each condition is a set of values. A person SHALL match the conditions when, for every condition that has values, their field equals one of those values (OR within a condition, AND across conditions). A rule SHALL also hold **Always include** and **Always exclude** employee lists: an excluded person never matches, and an included person always matches unless also excluded. A rule with no condition values and no included people SHALL match nobody. Designation values SHALL be compared ignoring case and extra spaces.

#### Scenario: AND across fields
- **WHEN** a rule has Department = Factory and Category = Worker
- **THEN** it matches only employees who are in Factory and are Workers

#### Scenario: OR within a field
- **WHEN** a rule has Department = HR, L&D
- **THEN** it matches employees in either department

#### Scenario: Manual include and exclude
- **WHEN** a rule has Department = Sales, includes a Finance employee and excludes E1003 (Sales)
- **THEN** it matches every Sales employee except E1003, plus that Finance employee

#### Scenario: Empty rule
- **WHEN** a cluster has no conditions and no included people
- **THEN** it has 0 members

#### Scenario: By work location
- **WHEN** the Factory cluster's rule has Location = Plant A, Plant B
- **THEN** it matches everyone working at those locations, whatever their department
