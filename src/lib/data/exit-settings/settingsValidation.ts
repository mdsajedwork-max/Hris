// Checks for every settings group. Each returns errors keyed by field path; an empty object means valid.
import { unknownPlaceholders } from './templates';
import type { SettingsGroup, SettingsValues } from './defaults';
import { normDept } from '../self-exit/checklist';

export type Errors = Record<string, string>;

const whole = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const between = (n: unknown, min: number, max: number) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;

export function validateNotice(v: SettingsValues['notice']): Errors {
	const e: Errors = {};
	for (const [type, rule] of Object.entries(v)) if (!whole(rule?.days, 0, 365)) e[`notice.${type}`] = 'Enter whole days from 0 to 365.';
	return e;
}

export function validateSla(v: SettingsValues['sla']): Errors {
	const e: Errors = {};
	for (const [k, n] of Object.entries(v.wd)) if (!whole(n, 0, 60)) e[`wd.${k}`] = 'Enter whole working days from 0 to 60.';
	for (const [k, n] of Object.entries(v.clearance)) if (n !== null && !whole(n, 0, 60)) e[`clearance.${k}`] = 'Enter whole working days from 0 to 60, or leave empty for none.';
	return e;
}

export function validateEscalation(v: SettingsValues['escalation']): Errors {
	const e: Errors = {};
	if (!v.length) e.list = 'Keep at least one escalation level.';
	v.forEach((l, i) => {
		if (!whole(l.afterWd, 1, 60)) e[`level.${i}.afterWd`] = 'Enter whole working days from 1 to 60.';
		else if (i > 0 && l.afterWd <= v[i - 1].afterWd) e[`level.${i}.afterWd`] = 'Each level must come after the one above it.';
		if (!l.to.trim()) e[`level.${i}.to`] = 'Say who is notified.';
	});
	return e;
}

export function validateBenefits(v: SettingsValues['benefits']): Errors {
	const e: Errors = {};
	for (const [type, r] of Object.entries(v)) {
		if (!whole(r.minYears, 0, 50)) e[`${type}.minYears`] = 'Enter whole years from 0 to 50.';
		if (!between(r.factor, 0, 5)) e[`${type}.factor`] = 'Enter a factor from 0 to 5.';
	}
	return e;
}

export function validateSettlement(v: SettingsValues['settlement']): Errors {
	const e: Errors = {};
	if (!between(v.basicRatio, 0.01, 1)) e.basicRatio = 'Enter a share between 1% and 100%.';
	if (!between(v.taxRateOnSalary, 0, 1)) e.taxRateOnSalary = 'Enter a rate between 0% and 100%.';
	if (!['daysInMonth', 'thirty'].includes(v.shortfallDayBasis)) e.shortfallDayBasis = 'Pick a day basis.';
	return e;
}

export function validateApprovals(v: SettingsValues['approvals']): Errors {
	const e: Errors = {};
	const { lanes } = v;
	if (!lanes.length) e.lanes = 'Keep at least one step.';
	if (lanes.at(-1)?.stepId !== 'payment') e.lanes = 'Payment must stay the last step.';
	lanes.forEach((l, i) => {
		if (!l.roles.length) e[`lane.${i}.roles`] = 'Choose at least one signing role.';
		if (l.stepId === 'payment' && l.minNet !== undefined) e[`lane.${i}.minNet`] = 'Payment is always required.';
		else if (l.minNet !== undefined && !(Number.isFinite(l.minNet) && l.minNet >= 0)) e[`lane.${i}.minNet`] = 'Enter an amount of 0 or more, or leave empty.';
	});
	for (const [role, alt] of Object.entries(v.alternates)) if (alt === role) e[`alt.${role}`] = 'A role cannot be its own alternate.';
	return e;
}

export function validateTemplates(v: SettingsValues['templates']): Errors {
	const e: Errors = {};
	for (const [id, text] of Object.entries(v)) {
		if (!text.trim()) e[id] = 'The template cannot be empty.';
		else {
			const unknown = unknownPlaceholders(text);
			if (unknown.length) e[id] = `Unknown placeholder: ${unknown.map((p) => `{${p}}`).join(', ')}.`;
		}
	}
	return e;
}

/** Each list: no empty label, no label twice (case-insensitive). Each clearance: no empty or repeated department name. */
export function validateChecklists(v: SettingsValues['checklists']): Errors {
	const e: Errors = {};
	const items = (list: string[], key: string) => {
		const seen = new Set<string>();
		list.forEach((label, i) => {
			const k = label.trim().toLowerCase();
			if (!k) e[`${key}.${i}`] = 'Enter a label.';
			else if (seen.has(k)) e[`${key}.${i}`] = 'This item is already in the list.';
			seen.add(k);
		});
	};
	for (const [id, c] of Object.entries(v)) {
		items(c.global, `${id}.global`);
		const names = new Set<string>();
		c.departments.forEach((d, j) => {
			const n = normDept(d.dept);
			if (!n) e[`${id}.dept.${j}.name`] = 'Enter the department.';
			else if (names.has(n)) e[`${id}.dept.${j}.name`] = 'This department already has a list.';
			names.add(n);
			items(d.items, `${id}.dept.${j}`);
		});
	}
	return e;
}

export function validateInterview(v: SettingsValues['interview']): Errors {
	const e: Errors = {};
	for (const [route, qs] of Object.entries(v)) {
		const seen = new Set<string>();
		qs.forEach((q, i) => {
			const k = q.text.trim().toLowerCase();
			if (!k) e[`${route}.${i}`] = 'Enter the question.';
			else if (seen.has(k)) e[`${route}.${i}`] = 'This question is already in the template.';
			seen.add(k);
			if (q.kind === 'choice' && (q.options ?? []).filter((o) => o.trim()).length < 2) e[`${route}.${i}.options`] = 'Give at least two choices.';
		});
	}
	return e;
}

export const VALIDATE: { [G in SettingsGroup]: (v: SettingsValues[G]) => Errors } = {
	notice: validateNotice,
	sla: validateSla,
	escalation: validateEscalation,
	benefits: validateBenefits,
	settlement: validateSettlement,
	approvals: validateApprovals,
	templates: validateTemplates,
	checklists: validateChecklists,
	interview: validateInterview
};
