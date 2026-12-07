// HR admin business scope (ld-tna-roles-scope; doc §9 "HR Admin can be restricted per Business"): one predicate the TNA views read through.
import type { Employee } from '../employees';
import type { Mdp } from './types';

/** Null or empty: every business */
export const inScope = (business: string, scope: string[] | null) => !scope?.length || scope.includes(business);

/** MDPs of people in scope: the business recorded on the MDP, else the employee master's */
export const scopedMdps = (mdps: Mdp[], scope: string[] | null, employees: Employee[]) => {
	if (!scope?.length) return mdps;
	const biz = new Map(employees.map((e) => [e.id, e.business]));
	return mdps.filter((m) => inScope(m.snapshot?.business ?? biz.get(m.employeeId) ?? '', scope));
};

export const scopedEmployees = (employees: Employee[], scope: string[] | null) => (scope?.length ? employees.filter((e) => inScope(e.business, scope)) : employees);
