// What the settings screen edits, and a frozen copy of the shipped defaults for "Restore defaults".
// The copy is taken when this module first loads, before any saved setting is applied.
import { ABSENT, ALTERNATES, APPROVAL_LANES, BENEFIT_RULES, CLEARANCE_CATALOG, ESCALATION, NOTICE_RULES, SETTLEMENT_RULES, SLA_WD } from '../self-exit/config';
import type { ApprovalLane, BenefitRule, NoticeRule } from '../self-exit/config';
import type { DeptList } from '../self-exit/checklist';
import type { Role } from '../exit-cases/roles';
import type { JobType } from '../self-exit/types';
import { TEMPLATES, type TemplateId } from './templates';
import { INTERVIEW_TEMPLATES } from '../self-exit/interview';
import type { InterviewQuestion, Route } from '../self-exit/types';

export type SettingsGroup = 'notice' | 'sla' | 'escalation' | 'benefits' | 'settlement' | 'approvals' | 'templates' | 'checklists' | 'interview';

export interface SettingsValues {
	notice: Partial<Record<JobType, NoticeRule>>;
	sla: { wd: typeof SLA_WD; clearance: Record<string, number | null> };
	escalation: { afterWd: number; to: string }[];
	benefits: Record<JobType, BenefitRule>;
	settlement: { basicRatio: number; shortfallDayBasis: 'daysInMonth' | 'thirty'; taxRateOnSalary: number; pending: { shortfallDayBasis: boolean; taxRate: boolean } };
	approvals: { lanes: ApprovalLane[]; alternates: Partial<Record<Role, Role>>; absent: Role[] };
	templates: Record<TemplateId, string>;
	/** Clearance checklist templates by clearance id: the global list and employee-department lists (clearance-checklist-by-department) */
	checklists: Record<string, { global: string[]; departments: DeptList[] }>;
	/** Exit interview questions by route */
	interview: Record<Route, InterviewQuestion[]>;
}

const clone = <T>(v: T): T => structuredClone(v);

/** The current config as editable values */
export function readConfig(): SettingsValues {
	return clone({
		notice: NOTICE_RULES,
		sla: { wd: SLA_WD, clearance: Object.fromEntries(CLEARANCE_CATALOG.map((d) => [d.id, d.slaWd])) },
		escalation: ESCALATION,
		benefits: BENEFIT_RULES,
		settlement: SETTLEMENT_RULES,
		approvals: { lanes: APPROVAL_LANES, alternates: ALTERNATES, absent: ABSENT },
		templates: TEMPLATES,
		// Distributor is outside the company and has no checklist
		checklists: Object.fromEntries(CLEARANCE_CATALOG.filter((d) => d.id !== 'distributor').map((d) => [d.id, { global: d.checklist ?? [], departments: d.checklistByDept ?? [] }])),
		interview: INTERVIEW_TEMPLATES
	});
}

export const DEFAULTS: Readonly<SettingsValues> = readConfig();
export const defaultsOf = <G extends SettingsGroup>(group: G): SettingsValues[G] => clone(DEFAULTS[group]);
