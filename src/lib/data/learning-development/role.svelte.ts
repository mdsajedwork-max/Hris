// Who is acting on the L&D screens: a role and the person (design D3). A dev switch until real sign-in exists (FDD-02 §3 roles).
import { readJson, writeJson } from '../self-exit/storage';
import { EMPLOYEES, employeeById } from './employees';
import { trainingStore } from './training/store.svelte';
import { isLive } from './progress/store.svelte';

export type LdRole = 'admin' | 'trainer' | 'employee' | 'superadmin';

/** The L&D Admin and the Super Admin (ld-tna-roles-scope) manage the same pages */
export const isAdmin = (r: LdRole) => r === 'admin' || r === 'superadmin';

export const LD_ROLE_LABEL: Record<LdRole, string> = {
	admin: 'L&D Admin',
	trainer: 'Trainer',
	employee: 'Employee',
	superadmin: 'Super Admin'
};

// v2: everyone starts as Super Admin, who sees every screen; only the guide acts as other roles (and puts this back)
const KEY = 'ld-role-v2';
const PERSON_KEY = 'ld-person-v2';

/** Ids with a count, most first: who the picker offers for a role */
function ranked(ids: string[]): string[] {
	const n = new Map<string, number>();
	for (const id of ids) n.set(id, (n.get(id) ?? 0) + 1);
	return [...n.keys()].sort((a, b) => n.get(b)! - n.get(a)! || a.localeCompare(b));
}

/** People the dev simulator offers for a role, the default first */
export function peopleFor(role: LdRole): string[] {
	const trainings = trainingStore.trainings;
	// Learners in live trainings first, then everyone else, so any employee can be tried (ld-tna-cycle-mdp)
	// The Super Admin's Learn pages show the busiest learner, so they are full
	if (role === 'employee' || role === 'superadmin') {
		const first = ranked(trainings.filter(isLive).flatMap((t) => t.participants));
		return [...first, ...EMPLOYEES.map((e) => e.id).filter((id) => !first.includes(id))];
	}
	if (role === 'trainer') return ranked(trainings.flatMap((t) => (t.trainer?.source === 'internal' ? [t.trainer.id] : [])));
	return EMPLOYEES.map((e) => e.id);
}

class LdRoleContext {
	role = $state<LdRole>('superadmin');
	personId = $state('');
	person = $derived(employeeById(this.personId));
	/** Only the L&D Admin publishes and archives; a trainer submits for review */
	canPublish = $derived(isAdmin(this.role));

	load() {
		const saved = readJson<LdRole>(KEY);
		if (saved && saved in LD_ROLE_LABEL) this.role = saved;
		this.personId = readJson<string>(PERSON_KEY) ?? '';
	}

	/** After the catalogue loads: a person who fits the role, or the role's default */
	ensurePerson() {
		const ok = peopleFor(this.role);
		if (!ok.includes(this.personId)) this.setPerson(ok[0] ?? EMPLOYEES[0].id);
	}

	use(role: LdRole) {
		this.role = role;
		writeJson(KEY, role);
		this.setPerson(peopleFor(role)[0] ?? EMPLOYEES[0].id);
	}

	setPerson(id: string) {
		this.personId = id;
		writeJson(PERSON_KEY, id);
	}
}

export const ldRole = new LdRoleContext();
