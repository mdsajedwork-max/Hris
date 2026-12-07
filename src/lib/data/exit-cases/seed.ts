// Mock cases for every role screen. Built by running the real lifecycle actions, so the seed can never
// drift from the rules (SLAs, gates, stages). The set covers a state for each desk: Team Exits, Exit Desk,
// Department Desk (IT and Accounts) and Approval Desk (every lane).
import { addCalendarDays } from '../offboardingDates';
import { isOpen } from '../self-exit/clearance';
import { PROFILE_PRESETS, routeOf } from '../self-exit/profile';
import { createRequest, moveToStage, type Ctx } from '../self-exit/lifecycle/core';
import { REASONS } from '../self-exit/config';
import { interviewFor } from '../self-exit/interview';
import { acceptRequest, acknowledgeSuccessor, answerInterview, setClearanceResult, setExitInterview, submitHandover, tickAllItems } from '../self-exit/lifecycle/exitTasks';
import { holdRequest, rejectRequest } from '../self-exit/lifecycle/hr';
import { rejectFile, returnStep, signStep } from '../self-exit/lifecycle/lanes';
import { acknowledgeHandover, forwardToHr, recordSalesSignature, salesAdminForward, startDeathCase } from '../self-exit/lifecycle/routing';
import { approveNext, closeCase, publishTopSheet, recordPayment } from '../self-exit/lifecycle/settlement';
import type { EmployeeProfile, ExitRequest } from '../self-exit/types';
import { SUPERVISOR_NAME } from './roles';

type Preset = 'corporate' | 'factory' | 'sales' | 'management';
type Progress = 'routing' | 'forwarded' | 'accepted' | 'handover' | 'clearing' | 'settlement' | 'approval' | 'payment' | 'closed';

const ORDER: Progress[] = ['routing', 'forwarded', 'accepted', 'handover', 'clearing', 'settlement', 'approval', 'payment', 'closed'];

interface Spec {
	name: string;
	designation: string;
	preset: Preset;
	manager: string;
	/** Days since the resignation was submitted */
	submitted: number;
	/** Last working day, days from today */
	lwd: number;
	/** How far the case has progressed */
	to: Progress;
	/** Clearance ids left open when `to` is 'clearing' */
	open?: string[];
	/** Dues each department states when it clears, replacing the profile's mock dues */
	dues?: Record<string, number>;
	/** At the approval stage: how many steps of the chain have been signed (default 1, so IAC is current) */
	approvalSteps?: number;
	/** HR created it on the employee's behalf */
	createdByHr?: boolean;
	/** Anything unusual that makes the case a different state: a hold, a rejection, a request */
	after?: (r: ExitRequest, ctx: Ctx) => void;
}

const OTHER = 'Kamal Uddin';
const IAC = { role: 'iac', by: 'IAC Auditor' } as const;

const SPECS: Spec[] = [
	// --- Team Exits: forward, handover, supervisor clearance ---
	{ name: 'Rakib Hasan', designation: 'Backend Developer', preset: 'corporate', manager: SUPERVISOR_NAME, submitted: 6, lwd: 24, to: 'routing' },
	{
		name: 'Shapla Khatun',
		designation: 'Territory Sales Executive',
		preset: 'sales',
		manager: OTHER,
		submitted: 2,
		lwd: 28,
		to: 'routing',
		after: (r, ctx) => {
			forwardToHr(r, OTHER, undefined, ctx);
			recordSalesSignature(r, 'unitDirector', 'Unit Director', ctx);
		}
	},
	{ name: 'Mim Akter', designation: 'Sales Coordinator', preset: 'sales', manager: SUPERVISOR_NAME, submitted: 1, lwd: 29, to: 'routing' },
	{ name: 'Tareq Aziz', designation: 'Key Account Executive', preset: 'sales', manager: SUPERVISOR_NAME, submitted: 3, lwd: 27, to: 'routing', after: (r, ctx) => forwardToHr(r, SUPERVISOR_NAME, 'Please collect the signatures.', ctx) },
	{ name: 'Samira Haque', designation: 'Data Analyst', preset: 'corporate', manager: SUPERVISOR_NAME, submitted: 12, lwd: 4, to: 'handover' },
	{ name: 'Fahim Chowdhury', designation: 'Test Automation Engineer', preset: 'corporate', manager: SUPERVISOR_NAME, submitted: 20, lwd: 10, to: 'clearing', open: ['supervisor', 'hod', 'legal', 'finance'] },
	{
		name: 'Lamia Parvin',
		designation: 'UX Designer',
		preset: 'corporate',
		manager: SUPERVISOR_NAME,
		submitted: 16,
		lwd: 9,
		to: 'clearing',
		open: ['supervisor', 'hod', 'legal'],
		after: (r, ctx) => setClearanceResult(r, 'supervisor', { status: 'rejected', comment: 'The project files are not on the shared drive yet.' }, ctx)
	},
	{ name: 'Shewly Begum', designation: 'Market Development Officer', preset: 'sales', manager: OTHER, submitted: 18, lwd: 8, to: 'clearing', open: ['distributor', 'sales_admin', 'finance'] },

	// --- Exit Desk: accept, hold, reject, interview, check, Top Sheet, returned, close, requests ---
	{ name: 'Rezaul Karim', designation: 'Shift Supervisor', preset: 'factory', manager: OTHER, submitted: 3, lwd: 27, to: 'forwarded' },
	{ name: 'Mousumi Das', designation: 'Payables Executive', preset: 'corporate', manager: OTHER, submitted: 5, lwd: 25, to: 'forwarded', after: (r, ctx) => holdRequest(r, 'Waiting for the notice period decision from Legal.', ctx) },
	{ name: 'Alamgir Hossain', designation: 'Packing Operator', preset: 'factory', manager: OTHER, submitted: 7, lwd: 5, to: 'forwarded', after: (r, ctx) => rejectRequest(r, 'The resignation letter is unsigned.', ctx) },
	{ name: 'Ritu Sarker', designation: 'Talent Acquisition Officer', preset: 'corporate', manager: OTHER, submitted: 4, lwd: 26, to: 'forwarded', after: (r, ctx) => (r.correction = { note: 'My date of joining is wrong in the profile.', at: ctx.now }) },
	{ name: 'Nabila Rahman', designation: 'Communications Executive', preset: 'corporate', manager: OTHER, submitted: 9, lwd: 21, to: 'accepted' },
	{
		name: 'Shafiq Mahmud',
		designation: 'Supply Chain Executive',
		preset: 'corporate',
		manager: OTHER,
		submitted: 11,
		lwd: 19,
		to: 'handover',
		after: (r, ctx) => (r.withdrawal = { state: 'pending', reason: 'I received a counter offer and wish to stay.', at: ctx.now })
	},
	{
		name: 'Rokeya Sultana',
		designation: 'Admin Assistant',
		preset: 'corporate',
		manager: OTHER,
		submitted: 2,
		lwd: 28,
		to: 'forwarded',
		createdByHr: true
	},
	{ name: 'Kawser Ahmed', designation: 'Cost Accountant', preset: 'corporate', manager: OTHER, submitted: 30, lwd: -3, to: 'settlement' },
	{ name: 'Jamal Uddin', designation: 'Warehouse Keeper', preset: 'factory', manager: OTHER, submitted: 75, lwd: -35, to: 'closed', after: (r) => (r.certificateRequested = true) },
	{ name: 'Tahmina Nasrin', designation: 'HR Officer', preset: 'corporate', manager: SUPERVISOR_NAME, submitted: 70, lwd: -30, to: 'closed' },

	// --- Department Desk: IT, Accounts clearance, payment ---
	{ name: 'Arman Sheikh', designation: 'Systems Administrator', preset: 'corporate', manager: OTHER, submitted: 24, lwd: -4, to: 'clearing', open: ['it', 'finance'] },
	{ name: 'Delwar Hossain', designation: 'Filling Operator', preset: 'factory', manager: OTHER, submitted: 50, lwd: -16, to: 'payment' },
	{ name: 'Rehana Khatun', designation: 'QC Analyst', preset: 'factory', manager: OTHER, submitted: 55, lwd: -20, to: 'payment', after: (r, ctx) => recordPayment(r, ctx) },
	{ name: 'Mizanur Rahman', designation: 'Distribution Officer', preset: 'sales', manager: OTHER, submitted: 52, lwd: -18, to: 'payment', dues: { finance: 275000 } },

	// --- Approval Desk: every lane, a return and a rejection ---
	{ name: 'Farzana Yeasmin', designation: 'Senior Manager, Finance', preset: 'management', manager: SUPERVISOR_NAME, submitted: 40, lwd: -9, to: 'approval' },
	{ name: 'Sharmin Nahar', designation: 'Treasury Analyst', preset: 'corporate', manager: OTHER, submitted: 38, lwd: -8, to: 'approval', after: (r, ctx) => returnStep(r, 'iac', IAC.role, IAC.by, 'The notice shortfall deduction needs a calculation note.', ctx) },
	{ name: 'Sabbir Ahmed', designation: 'Fleet Officer', preset: 'sales', manager: OTHER, submitted: 41, lwd: -10, to: 'approval', after: (r, ctx) => rejectFile(r, 'iac', IAC.role, IAC.by, 'Dues do not match the Accounts statement.', ctx) },
	{ name: 'Hasan Mahmud', designation: 'Sourcing Officer', preset: 'corporate', manager: OTHER, submitted: 42, lwd: -11, to: 'approval', approvalSteps: 2 },
	{ name: 'Nilufa Yasmin', designation: 'Legal Compliance Officer', preset: 'corporate', manager: OTHER, submitted: 43, lwd: -12, to: 'approval', approvalSteps: 3 },
	{
		name: 'Tamanna Haque',
		designation: 'Marketing Manager',
		preset: 'management',
		manager: OTHER,
		submitted: 44,
		lwd: -13,
		to: 'approval',
		approvalSteps: 3,
		after: (r, ctx) => signStep(r, 'headHrCfo', 'cfo', 'CFO', ctx)
	},
	{ name: 'Asif Iqbal', designation: 'Zonal Manager', preset: 'management', manager: OTHER, submitted: 46, lwd: -14, to: 'approval', approvalSteps: 4 }
];

const reached = (spec: Spec, step: Progress) => ORDER.indexOf(spec.to) >= ORDER.indexOf(step);

function profileFor(spec: Spec, index: number): EmployeeProfile {
	const base = PROFILE_PRESETS.find((p) => p.id === spec.preset)!.profile;
	const n = 20000 + index;
	return {
		...base,
		fullName: spec.name,
		designation: spec.designation,
		manager: spec.manager,
		enroll: String(n),
		employeeCode: `AFBL-${n}`,
		email: `${spec.name.toLowerCase().replace(/\s+/g, '.')}@example.com`
	};
}

/** Clears every open clearance except the listed ids, stating dues where the profile or the spec has them */
function clearAllExcept(r: ExitRequest, keep: string[], dues: Record<string, number> | undefined, ctx: Ctx) {
	for (const t of r.clearances.filter(isOpen)) {
		if (keep.includes(t.id)) continue;
		const amount = dues?.[t.id] ?? (t.duesHead ? r.profile.mockDues[t.id] : undefined);
		tickAllItems(r, t.id);
		setClearanceResult(r, t.id, amount ? { status: 'dues', amount, comment: 'Outstanding balance' } : { status: 'cleared' }, ctx);
	}
}

function build(spec: Spec, index: number, today: string): ExitRequest {
	const events: ExitRequest['events'] = [];
	const at = `${addCalendarDays(today, -spec.submitted)}T09:00:00`;
	const ctx: Ctx = {
		now: at,
		today,
		emit: (kind, text, by, unread = false) => events.unshift({ id: `${index}-${events.length}`, kind, text, by, at, unread })
	};
	const profile = profileFor(spec, index);
	const r = createRequest(
		{
			profile,
			route: routeOf(profile),
			lastDay: addCalendarDays(today, spec.lwd),
			// Varied so the Admin Overview's reasons chart has something to show
			reason: REASONS[(index * 3) % (REASONS.length - 1)].value,
			letter: { name: 'resignation-letter.pdf', size: 120_000, type: 'application/pdf' },
			form: {},
			ownerId: `seed-${index + 1}`,
			createdBy: spec.createdByHr ? 'HR' : undefined
		},
		ctx
	);
	r.events = events;

	if (spec.createdByHr) {
		// HR submitted it for the employee: Routing is skipped and it waits for HR acceptance
		r.routing = { at, by: 'HR Executive' };
		moveToStage(r, 'acceptance', ctx);
	} else if (reached(spec, 'forwarded')) {
		forwardToHr(r, spec.manager, undefined, ctx);
		recordSalesSignature(r, 'unitDirector', 'Unit Director', ctx);
		recordSalesSignature(r, 'salesHead', 'Sales Head', ctx);
		salesAdminForward(r, ctx);
	}
	if (reached(spec, 'accepted')) acceptRequest(r, ctx);
	if (reached(spec, 'accepted') && r.exitType !== 'Death') answerInterview(r, sampleAnswers(r, index), ctx);
	if (reached(spec, 'handover')) {
		r.handover.draft = { tasks: [{ text: 'Weekly reports', extra: 'Handed over' }], successor: 'A. Karim', handoverDetails: 'Files are on the shared drive.' };
		r.handover.signedName = profile.fullName;
		r.handover.consent = true;
		submitHandover(r, ctx);
	}
	if (reached(spec, 'clearing')) {
		setExitInterview(r, { status: 'done' }, ctx);
		acknowledgeSuccessor(r, ctx);
		acknowledgeHandover(r, spec.manager, ctx);
		clearAllExcept(r, spec.open ?? [], spec.dues, ctx);
	}
	if (reached(spec, 'approval')) {
		publishTopSheet(r, 'Initial calculation', ctx);
		if (spec.to === 'approval') for (let i = 0; i < (spec.approvalSteps ?? 1); i++) approveNext(r, ctx);
	}
	if (reached(spec, 'payment')) for (let i = 0; i < 10 && r.stage < 6; i++) approveNext(r, ctx);
	if (reached(spec, 'closed')) {
		recordPayment(r, ctx);
		closeCase(r, ctx);
	}
	spec.after?.(r, ctx);
	spreadReleases(r, index, today);
	return r;
}

const SUGGESTIONS = ['More clarity on career paths.', 'Faster approvals for small purchases.', 'Better onboarding for new joiners.', 'Flexible hours would help.', 'Team outings were great, keep them.'];

/** Deterministic exit interview answers for a sample case (Admin Overview, exit interview tab) */
function sampleAnswers(r: ExitRequest, index: number): Record<string, string> {
	const out: Record<string, string> = {};
	(r.exitInterview.questions ?? interviewFor(r.route)).forEach((q, qi) => {
		const n = index * 7 + qi * 3;
		if (q.kind === 'rating') out[q.id] = String(2 + (n % 4));
		else if (q.kind === 'choice' && q.options?.length) out[q.id] = q.options[n % q.options.length];
		else if (q.kind === 'text' && index % 2 === 0) out[q.id] = SUGGESTIONS[index % SUGGESTIONS.length];
	});
	return out;
}

/** The lifecycle runs in one instant for a sample case; spread release times over a few days so clearance speed shows */
function spreadReleases(r: ExitRequest, index: number, today: string) {
	r.clearances.forEach((c, ci) => {
		if (!c.releasedAt) return;
		const d = new Date(c.releasedAt);
		d.setDate(d.getDate() + ((index + ci * 2) % 6) + (c.id === 'accounts' ? 3 : 0));
		const iso = d.toISOString().slice(0, 19);
		if (iso.slice(0, 10) <= today) c.releasedAt = iso;
	});
}

const DEATH = { name: 'Mahbub Alam', id: 'seed-death' };

/** A death reported by the supervisor: HR-initiated, employee steps skipped, clearances open */
function deathCase(today: string): ExitRequest {
	const base = PROFILE_PRESETS[0].profile;
	const profile: EmployeeProfile = { ...base, fullName: DEATH.name, designation: 'Principal Engineer', manager: SUPERVISOR_NAME, enroll: '29999', employeeCode: 'AFBL-29999', email: 'mahbub.alam@example.com' };
	const events: ExitRequest['events'] = [];
	const at = `${addCalendarDays(today, -2)}T09:00:00`;
	const ctx: Ctx = { now: at, today, emit: (kind, text, by, unread = false) => events.unshift({ id: `death-${events.length}`, kind, text, by, at, unread }) };
	const r = startDeathCase({ profile, route: routeOf(profile), date: addCalendarDays(today, -2), reporter: SUPERVISOR_NAME, nominee: 'Shirin Alam (spouse)' }, ctx);
	r.ownerId = DEATH.id;
	r.events = events;
	return r;
}

export function seedCases(today: string): ExitRequest[] {
	return [...SPECS.map((s, i) => build(s, i, today)), deathCase(today)];
}

/** The id of a person's sample case, found by name so links (the mind map's demo states) do not depend on the list's order; undefined if there is none */
export function sampleId(name: string): string | undefined {
	if (name === DEATH.name) return DEATH.id;
	const i = SPECS.findIndex((s) => s.name === name);
	return i < 0 ? undefined : `seed-${i + 1}`;
}
