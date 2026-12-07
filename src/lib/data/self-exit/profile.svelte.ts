// The signed-in employee's profile. Mock until the HRIS integration exists; the dev simulator can
// switch presets to preview every route.
import { DEFAULT_PROFILE, PROFILE_PRESETS, routeOf } from './profile';
import { readJson, writeJson } from './storage';
import type { EmployeeProfile } from './types';

const KEY = 'self-exit-profile-preset-v1';

class ProfileStore {
	preset = $state('corporate');
	current = $derived<EmployeeProfile>(PROFILE_PRESETS.find((p) => p.id === this.preset)?.profile ?? DEFAULT_PROFILE);
	route = $derived(routeOf(this.current));

	load() {
		const saved = readJson<string>(KEY);
		if (saved && PROFILE_PRESETS.some((p) => p.id === saved)) this.preset = saved;
	}

	use(id: string) {
		this.preset = id;
		writeJson(KEY, id);
	}
}

export const employee = new ProfileStore();
