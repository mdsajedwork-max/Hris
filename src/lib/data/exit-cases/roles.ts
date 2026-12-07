// Roles and the signed-in person for each (mock until real sign-in exists).
export type Role = 'employee' | 'supervisor' | 'hr' | 'it' | 'accounts' | 'iac' | 'headIac' | 'cfo' | 'gcpo' | 'rsm' | 'salesAdmin' | 'sysadmin' | 'superadmin' | 'admin' | 'store' | 'canteen' | 'aefps' | 'legal';

export const ROLE_LABEL: Record<Role, string> = {
	employee: 'Employee',
	supervisor: 'Supervisor',
	hr: 'HR',
	it: 'IT',
	accounts: 'Accounts',
	iac: 'IAC',
	headIac: 'Head of IAC',
	cfo: 'CFO',
	gcpo: 'GCPO',
	rsm: 'RSM / ASM',
	salesAdmin: 'Sales Admin',
	sysadmin: 'System Admin',
	superadmin: 'Super Admin',
	// Clearance departments without a desk before clearance-checklist-templates
	admin: 'Admin Department',
	store: 'Store',
	canteen: 'Canteen',
	aefps: 'AEFPS',
	legal: 'Legal'
};

/** The signed-in person for the Supervisor role (the mock manager of the sample employee) */
export const SUPERVISOR_NAME = 'Rahim Chowdhury';
export const HR_NAME = 'HR Executive';

/** Who signs for each role in the mock */
export const ROLE_PERSON: Record<Role, string> = {
	employee: 'You',
	supervisor: SUPERVISOR_NAME,
	hr: HR_NAME,
	it: 'IT Officer',
	accounts: 'Accounts Officer',
	iac: 'IAC Auditor',
	headIac: 'Head of IAC',
	cfo: 'CFO',
	gcpo: 'GCPO',
	rsm: 'Regional Sales Manager',
	salesAdmin: 'Sales Admin Officer',
	sysadmin: 'System Admin',
	superadmin: 'Super Admin',
	admin: 'Admin Officer',
	store: 'Store Officer',
	canteen: 'Canteen Manager',
	aefps: 'AEFPS Officer',
	legal: 'Legal Officer'
};
