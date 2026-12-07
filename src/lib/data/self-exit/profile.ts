// Employee master data used by the self-exit flow: route rules and mock profiles.
// Mock profiles stand in for the HRIS employee master until an integration exists.
import type { EmployeeProfile, Route } from './types';

/** Route (clearance form variant) follows the job station (FR-RES-05) */
export function routeFromJobStation(jobStation: string): Route {
	const s = jobStation.toLowerCase();
	if (/(depot|territory|sales|distribution point|region)/.test(s)) return 'Sales';
	if (/(factory|plant|mill)/.test(s)) return 'Factory';
	return 'Corporate';
}

export const routeOf = (p: Pick<EmployeeProfile, 'jobStation'>): Route => routeFromJobStation(p.jobStation);

/** Plain-words label for the left panel and summaries */
export const ROUTE_LABEL: Record<Route, string> = {
	Corporate: 'Corporate (office)',
	Factory: 'Factory',
	Sales: 'Sales force'
};

const BASE: EmployeeProfile = {
	enroll: '10482',
	employeeCode: 'AFBL-10482',
	fullName: 'Md Sajed',
	designation: 'Software Engineer',
	department: 'Information Technology',
	unit: 'Akij Food and Beverage',
	jobStation: 'Head Office',
	mobile: '01711-000000',
	email: 'md.sajed@example.com',
	jobType: 'Permanent',
	joiningDate: '2020-03-15',
	manager: 'Rahim Chowdhury',
	grossSalary: 60000,
	managementGrade: false,
	nominatedDirector: false,
	bank: { bankName: 'City Bank', branch: 'Gulshan', accountNo: '1234567890123' },
	accruals: { providentFund: 90000, wppf: 12000, bonus: 0, incentive: 0, allowance: 0, otherBenefit: 14400, mobile: 1000 },
	mockDues: { canteen: 1200, finance: 5000 }
};

export interface ProfilePreset {
	id: string;
	label: string;
	profile: EmployeeProfile;
}

/** Presets let the dev simulator show every route and clearance variant */
export const PROFILE_PRESETS: ProfilePreset[] = [
	{ id: 'corporate', label: 'Corporate', profile: BASE },
	{
		id: 'factory',
		label: 'Factory',
		profile: { ...BASE, designation: 'Line Supervisor', department: 'Production', jobStation: 'Factory - Gazipur', jobType: 'Permanent', grossSalary: 38000 }
	},
	{
		id: 'sales',
		label: 'Sales',
		profile: { ...BASE, designation: 'Sales Officer', department: 'Sales', jobStation: 'Territory - Dhaka North', grossSalary: 42000, mockDues: { canteen: 0, finance: 3000, distributor: 0 } }
	},
	{
		id: 'management',
		label: 'Management',
		profile: { ...BASE, designation: 'Senior Manager', managementGrade: true, grossSalary: 140000, accruals: { ...BASE.accruals, providentFund: 360000, wppf: 40000, mobile: 2500 } }
	},
	{
		id: 'director',
		label: 'Director',
		profile: { ...BASE, designation: 'Director, Operations', managementGrade: true, nominatedDirector: true, grossSalary: 260000, accruals: { ...BASE.accruals, providentFund: 700000, wppf: 80000, mobile: 4000 } }
	}
];

export const DEFAULT_PROFILE: EmployeeProfile = BASE;

/** Rows for the read-only master data grid (FR-RES-02) */
export function profileFields(p: EmployeeProfile): [string, string][] {
	return [
		['Full name', p.fullName],
		['Designation', p.designation],
		['Department', p.department],
		['Unit', p.unit],
		['Enroll', p.enroll],
		['Employee code', p.employeeCode],
		['Job station', p.jobStation],
		['Job type', p.jobType],
		['Joining date', p.joiningDate],
		['Mobile', p.mobile],
		['Email', p.email],
		['Reporting manager', p.manager]
	];
}

/** Online payment needs bank name, branch and account number (FR-SET-08) */
export const bankComplete = (p: Pick<EmployeeProfile, 'bank'>) => !!(p.bank.bankName && p.bank.branch && p.bank.accountNo);
