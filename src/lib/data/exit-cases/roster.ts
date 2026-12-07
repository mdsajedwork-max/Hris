// Mock employee master for starting cases from the supervisor and HR screens.
// Replaced by the HRIS employee master later.
import { PROFILE_PRESETS, routeOf } from '../self-exit/profile';
import type { EmployeeProfile, ExitRequest, Route } from '../self-exit/types';
import { SUPERVISOR_NAME } from './roles';

interface Person {
	name: string;
	preset: 'corporate' | 'factory' | 'sales' | 'management';
	manager: string;
}

const PEOPLE: Person[] = [
	{ name: 'Salman Farooq', preset: 'corporate', manager: SUPERVISOR_NAME },
	{ name: 'Mitu Das', preset: 'corporate', manager: SUPERVISOR_NAME },
	{ name: 'Jahid Karim', preset: 'factory', manager: SUPERVISOR_NAME },
	{ name: 'Lutfa Begum', preset: 'sales', manager: 'Kamal Uddin' },
	{ name: 'Rafiq Islam', preset: 'management', manager: 'Kamal Uddin' },
	{ name: 'Tania Sultana', preset: 'factory', manager: 'Kamal Uddin' }
];

type CaseLike = Pick<ExitRequest, 'profile' | 'closed' | 'withdrawn'>;

const hasActiveCase = (cases: CaseLike[], name: string) => cases.some((c) => c.profile.fullName === name && !c.closed && !c.withdrawn);

export function profileOf(name: string): { profile: EmployeeProfile; route: Route } {
	const person = PEOPLE.find((p) => p.name === name)!;
	const base = PROFILE_PRESETS.find((p) => p.id === person.preset)!.profile;
	const n = 30001 + PEOPLE.indexOf(person);
	const profile = { ...base, fullName: person.name, manager: person.manager, enroll: String(n), employeeCode: `AFBL-${n}` };
	return { profile, route: routeOf(profile) };
}

export interface PersonMatch {
	name: string;
	enroll: string;
	designation: string;
	/** Has an active case, so a second one cannot be started (FR-RES-07) */
	disabled: boolean;
}

/** Search by enroll id first, then name. An empty query lists the first few. */
export function searchPeople(cases: CaseLike[], query: string, onlyManager?: string, limit = 6): PersonMatch[] {
	const q = query.trim().toLowerCase();
	const all = PEOPLE.filter((p) => !onlyManager || p.manager === onlyManager).map((p) => {
		const { profile } = profileOf(p.name);
		return { name: p.name, enroll: profile.enroll, designation: profile.designation, disabled: hasActiveCase(cases, p.name) };
	});
	if (!q) return all.slice(0, limit);
	const byEnroll = all.filter((p) => p.enroll.startsWith(q));
	const rest = all.filter((p) => !byEnroll.includes(p) && (p.enroll.includes(q) || p.name.toLowerCase().includes(q)));
	return [...byEnroll, ...rest].slice(0, limit);
}
