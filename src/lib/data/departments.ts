// The organisation's departments. Stands in for the HRIS department master, which is managed in its own part of the
// HRIS; other modules only read it (e.g. Exit Settings › Clearance checklists). Replace with the real master when wired.
export const HRIS_DEPARTMENTS: readonly string[] = [
	'Accounts and Finance',
	'Human Resources',
	'Information Technology',
	'Operations',
	'Production',
	'Sales',
	'Supply Chain'
];
