// Who may act as HR admin and for which businesses (ld-tna-roles-scope; doc §9): set by the Super Admin, kept in local storage.
import { readJson, writeJson } from '../../self-exit/storage';
import { EMPLOYEES } from '../employees';
import { ldRole } from '../role.svelte';

export interface HrAdmin {
	personId: string;
	/** Empty: every business */
	businesses: string[];
}

const KEY = 'ld-tna-access-v1';

/** Two sample HR admins from HR at Head Office: one for every business, one for Foods only */
function seed(): HrAdmin[] {
	const hr = EMPLOYEES.filter((e) => e.department === 'HR' && e.location === 'Head Office');
	return hr.slice(0, 2).map((e, i) => ({ personId: e.id, businesses: i ? ['Foods'] : [] }));
}

class AccessStore {
	admins = $state<HrAdmin[]>([]);
	ready = $state(false);

	ensure() {
		if (this.ready) return;
		const d = readJson<{ admins: HrAdmin[] }>(KEY);
		this.admins = d && Array.isArray(d.admins) ? d.admins : seed();
		this.ready = true;
	}
	private save() {
		writeJson(KEY, $state.snapshot({ admins: this.admins }));
	}
	reset() {
		writeJson(KEY, null);
		this.ready = false;
		this.ensure();
	}

	add(personId: string): string | void {
		this.ensure();
		if (!EMPLOYEES.some((e) => e.id === personId)) return 'Pick an employee';
		if (this.admins.some((a) => a.personId === personId)) return 'Already an HR admin';
		this.admins = [...this.admins, { personId, businesses: [] }];
		this.save();
	}
	remove(personId: string) {
		this.admins = this.admins.filter((a) => a.personId !== personId);
		this.save();
	}
	setScope(personId: string, businesses: string[]) {
		const a = this.admins.find((x) => x.personId === personId);
		if (!a) return;
		a.businesses = [...businesses];
		this.save();
	}
	/** The person's businesses; null when unlimited or not a scoped HR admin */
	scopeOf(personId: string): string[] | null {
		// Read-only: the layout loads the store on mount, so deriveds never write state
		const b = this.admins.find((a) => a.personId === personId)?.businesses;
		return b?.length ? b : null;
	}
	/** The acting L&D Admin's scope; the Super Admin and everyone else see all */
	get scope(): string[] | null {
		return ldRole.role === 'admin' ? this.scopeOf(ldRole.personId) : null;
	}
}

export const accessStore = new AccessStore();
