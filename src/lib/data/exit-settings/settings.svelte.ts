// The System Admin's saved settings. Defaults stay as the constants in config.ts; saved values are applied over
// those constants in place, so every existing reader sees them without a refactor. Mock persistence: swap
// `load` and `persist` for a backend later.
import { ABSENT, ALTERNATES, APPROVAL_LANES, BENEFIT_RULES, CLEARANCE_CATALOG, ESCALATION, NOTICE_RULES, SETTLEMENT_RULES, SLA_WD } from '../self-exit/config';
import { readJson, writeJson } from '../self-exit/storage';
import { defaultsOf, readConfig, type SettingsGroup, type SettingsValues } from './defaults';
import { TEMPLATES } from './templates';
import { INTERVIEW_TEMPLATES } from '../self-exit/interview';
import { VALIDATE, type Errors } from './settingsValidation';

const KEY = 'exit-settings-v1';
const GROUPS: SettingsGroup[] = ['notice', 'sla', 'escalation', 'benefits', 'settlement', 'approvals', 'templates', 'checklists', 'interview'];

export interface PendingItem {
	group: SettingsGroup;
	issue: string;
	label: string;
}

const clone = <T>(v: T): T => structuredClone(v);

/** Writes the saved values onto the config objects the rest of the app reads */
function applyToConfig(values: SettingsValues) {
	// The store's values are reactive proxies, which cannot be cloned; work from a plain copy
	const v = $state.snapshot(values) as SettingsValues;
	for (const k of Object.keys(NOTICE_RULES)) delete NOTICE_RULES[k as keyof typeof NOTICE_RULES];
	Object.assign(NOTICE_RULES, clone(v.notice));
	Object.assign(SLA_WD, v.sla.wd);
	for (const d of CLEARANCE_CATALOG) if (d.id in v.sla.clearance) d.slaWd = v.sla.clearance[d.id];
	ESCALATION.splice(0, ESCALATION.length, ...clone(v.escalation));
	Object.assign(BENEFIT_RULES, clone(v.benefits));
	Object.assign(SETTLEMENT_RULES, clone(v.settlement));
	APPROVAL_LANES.splice(0, APPROVAL_LANES.length, ...clone(v.approvals.lanes));
	for (const k of Object.keys(ALTERNATES)) delete ALTERNATES[k as keyof typeof ALTERNATES];
	Object.assign(ALTERNATES, clone(v.approvals.alternates));
	ABSENT.splice(0, ABSENT.length, ...v.approvals.absent);
	Object.assign(TEMPLATES, v.templates);
	// Checklist templates are read by buildClearances when HR accepts; open cases keep their own copy
	for (const d of CLEARANCE_CATALOG) {
		const c = v.checklists?.[d.id];
		if (!c) continue;
		d.checklist = clone(c.global);
		d.checklistByDept = clone(c.departments);
	}
	// Interview templates are copied into a case when the resignation is submitted
	if (v.interview) Object.assign(INTERVIEW_TEMPLATES, clone(v.interview));
}

class SettingsStore {
	values = $state<SettingsValues>(readConfig());
	loaded = false;

	/** Applies saved settings once. Safe to call from every page. */
	load() {
		if (this.loaded || typeof window === 'undefined') return;
		this.loaded = true;
		const saved = readJson<{ values?: Partial<SettingsValues> }>(KEY);
		if (saved?.values) {
			// Only known groups, so an old or hand-edited save cannot break the config
			const next = readConfig();
			for (const g of GROUPS) if (saved.values[g] !== undefined) (next[g] as unknown) = saved.values[g];
			// Checklists saved before department lists were one plain list per clearance: that list is the global one
			for (const [id, c] of Object.entries(next.checklists)) if (Array.isArray(c)) next.checklists[id] = { global: c, departments: [] };
			this.values = next;
		}
		applyToConfig(this.values);
	}

	private persist() {
		writeJson(KEY, { values: $state.snapshot(this.values) });
	}

	/** Validates and saves one group. Returns the errors; nothing is saved when there are any. */
	save<G extends SettingsGroup>(group: G, value: SettingsValues[G]): Errors {
		const errors = VALIDATE[group](value);
		if (Object.keys(errors).length) return errors;
		this.values[group] = clone($state.snapshot(value)) as SettingsValues[G];
		applyToConfig(this.values);
		this.persist();
		return {};
	}

	restore(group: SettingsGroup) {
		(this.values[group] as unknown) = defaultsOf(group);
		applyToConfig(this.values);
		this.persist();
	}

	/** The admin confirms the placeholder values of a group: the pending flags clear */
	confirm(group: SettingsGroup) {
		const v = clone($state.snapshot(this.values));
		if (group === 'notice') for (const r of Object.values(v.notice)) r.pending = false;
		if (group === 'benefits') for (const r of Object.values(v.benefits)) r.pending = false;
		if (group === 'settlement') v.settlement.pending = { shortfallDayBasis: false, taxRate: false };
		this.values = v;
		applyToConfig(v);
		this.persist();
	}

	/** Values still marked pending, with the FRD open issue each belongs to */
	pending = $derived.by<PendingItem[]>(() => {
		const v = this.values;
		const out: PendingItem[] = [];
		if (Object.values(v.notice).some((r) => r?.pending)) out.push({ group: 'notice', issue: 'O-1', label: 'Notice period days by job type' });
		if (Object.values(v.benefits).some((r) => r.pending)) out.push({ group: 'benefits', issue: 'O-3', label: 'PF, gratuity and WPPF eligibility and factors' });
		if (v.settlement.pending.shortfallDayBasis || v.settlement.pending.taxRate) out.push({ group: 'settlement', issue: 'O-6', label: 'Notice shortfall day basis and tax rate' });
		return out;
	});
}

export const settings = new SettingsStore();
