// Who is acting. A dev switch until real sign-in exists; case data is never changed by switching.
import { readJson, writeJson } from '../self-exit/storage';
import { ROLE_LABEL, ROLE_PERSON, type Role } from './roles';

// v2: everyone starts as Super Admin, who opens every desk (offboarding-superadmin-view)
const KEY = 'exit-role-v2';

class RoleContext {
	role = $state<Role>('superadmin');
	person = $derived(ROLE_PERSON[this.role]);

	load() {
		const saved = readJson<Role>(KEY);
		if (saved && saved in ROLE_LABEL) this.role = saved;
	}

	use(role: Role) {
		this.role = role;
		writeJson(KEY, role);
	}
}

export const roleContext = new RoleContext();
