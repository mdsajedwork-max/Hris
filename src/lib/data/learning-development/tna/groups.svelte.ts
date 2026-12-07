// Training Needs levels and clusters (ld-tna-levels-clusters), kept in local storage. Not tied to a year: edit any time.
import { readJson, writeJson } from '../../self-exit/storage';
import { EMPLOYEES } from '../employees';
import { normTopic } from '../requests/needs';
import { assign, assignLevels, emptyRule, nameError, newGroupId, seedClusters, seedDesignations, seedLevels, type DesignationLevel, type Group, type GroupRule, type LevelDef } from './groups';

// v2: levels moved from employee rules to designations
// v3: clean sample levels and clusters; earlier saves are dropped
// v4: the TNA master sheet's levels (Top, Mid, Junior), 32 designations and 17 cluster departments
const KEY = 'ld-tna-groups-v5';
const OLD_KEYS = ['ld-tna-groups-v3', 'ld-tna-groups-v2'];

interface Stored {
	levels: LevelDef[];
	designations: DesignationLevel[];
	clusters: Group[];
}

const moved = <T extends { id: string }>(list: T[], id: string, d: 1 | -1): T[] | null => {
	const i = list.findIndex((x) => x.id === id);
	const j = i + d;
	if (i < 0 || j < 0 || j >= list.length) return null;
	const out = [...list];
	[out[i], out[j]] = [out[j], out[i]];
	return out;
};

class GroupStore {
	levels = $state<LevelDef[]>(seedLevels());
	designations = $state<DesignationLevel[]>(seedDesignations());
	clusters = $state<Group[]>(seedClusters());
	ready = $state(false);

	private save() {
		writeJson(KEY, $state.snapshot({ levels: this.levels, designations: this.designations, clusters: this.clusters }));
	}

	ensure() {
		if (this.ready) return;
		for (const k of OLD_KEYS) writeJson(k, null);
		const d = readJson<Stored>(KEY);
		if (d && Array.isArray(d.levels) && Array.isArray(d.designations) && Array.isArray(d.clusters)) {
			this.levels = d.levels;
			this.designations = d.designations;
			this.clusters = d.clusters;
		}
		this.ready = true;
	}

	/** Live: recomputed from the current employee master */
	get levelAssignment() {
		return assignLevels(this.levels, this.designations, EMPLOYEES);
	}
	get clusterAssignment() {
		return assign(this.clusters, EMPLOYEES);
	}

	// --- Levels and designations ---

	addLevel(name: string): string | null {
		const e = nameError(name, this.levels, 'level');
		if (e) return e;
		this.levels = [...this.levels, { id: newGroupId(name, this.levels), name: name.trim() }];
		this.save();
		return null;
	}

	renameLevel(id: string, name: string): string | null {
		const e = nameError(name, this.levels, 'level', id);
		if (e) return e;
		this.levels = this.levels.map((l) => (l.id === id ? { ...l, name: name.trim() } : l));
		this.save();
		return null;
	}

	moveLevel(id: string, d: 1 | -1) {
		const next = moved(this.levels, id, d);
		if (!next) return;
		this.levels = next;
		this.save();
	}

	/** Its designations become unassigned */
	removeLevel(id: string) {
		this.levels = this.levels.filter((l) => l.id !== id);
		this.designations = this.designations.map((d) => (d.level === id ? { ...d, level: null } : d));
		this.save();
	}

	/** Sets the level of a listed designation, or lists one from the employee master */
	setDesignationLevel(name: string, level: string | null) {
		const i = this.designations.findIndex((d) => normTopic(d.name) === normTopic(name));
		if (i >= 0) this.designations[i] = { ...this.designations[i], level };
		else this.designations.push({ name, level });
		this.save();
	}

	/** The designations and their levels from a Master Sheet (ld-tna-master-import) */
	setDesignations(list: DesignationLevel[]) {
		this.designations = list.map((d) => ({ ...d }));
		this.save();
	}

	/** A designation nobody holds yet (e.g. from the sheet) */
	addDesignation(name: string, level: string | null): string | null {
		if (!normTopic(name)) return 'Enter a designation.';
		const held = EMPLOYEES.some((e) => normTopic(e.designation) === normTopic(name));
		if (held || this.designations.some((d) => normTopic(d.name) === normTopic(name))) return 'This designation is already in the list';
		this.designations = [...this.designations, { name: name.trim(), level }];
		this.save();
		return null;
	}

	/** Only designations nobody holds; ones in the employee master always stay listed */
	removeDesignation(name: string) {
		if (EMPLOYEES.some((e) => normTopic(e.designation) === normTopic(name))) return;
		this.designations = this.designations.filter((d) => normTopic(d.name) !== normTopic(name));
		this.save();
	}

	// --- Clusters ---

	addCluster(name: string): string | null {
		const e = nameError(name, this.clusters, 'cluster');
		if (e) return e;
		this.clusters = [...this.clusters, { id: newGroupId(name, this.clusters), name: name.trim(), rule: emptyRule() }];
		this.save();
		return null;
	}

	/** Name and rule together, as the editor saves them */
	updateCluster(id: string, name: string, rule: GroupRule): string | null {
		const e = nameError(name, this.clusters, 'cluster', id);
		if (e) return e;
		this.clusters = this.clusters.map((g) => (g.id === id ? { ...g, name: name.trim(), rule: structuredClone(rule) } : g));
		this.save();
		return null;
	}

	moveCluster(id: string, d: 1 | -1) {
		const next = moved(this.clusters, id, d);
		if (!next) return;
		this.clusters = next;
		this.save();
	}

	removeCluster(id: string) {
		this.clusters = this.clusters.filter((g) => g.id !== id);
		this.save();
	}

	resetAll() {
		this.levels = seedLevels();
		this.designations = seedDesignations();
		this.clusters = seedClusters();
		this.save();
	}
}

export const groupStore = new GroupStore();
