// Pure lifecycle engine for offboarding cases. Every function returns a new case
// (or the unchanged case plus errors) and appends to the activity log.
import type {
	ActionCtx,
	ActivityEntry,
	ApprovalRole,
	CaseStatus,
	ClearanceResolution,
	DeptId,
	ExitInterviewData,
	OffboardingKPIs,
	OverallStatus,
	PaymentRecord,
	PayInputs,
	Route,
	SeparationCase,
	SeparationType,
	StepKey,
	StepState,
	TopSheetAdjustment,
	WorkValue
} from './offboardingTypes';
import {
	APPROVAL_ROLES,
	DEPT_DEFS,
	STEPS,
	STEP_DEPS,
	STEP_ORDER,
	clearanceAmount,
	clearanceAmountKind,
	clearanceChecklist,
	clearanceDeptsFor,
	downstreamOf,
	isDeath,
	stepDef,
	stepOfItem
} from './offboardingSteps';
import { computeTopSheet } from './offboardingTopSheet';
import { dateOnly, nowIso } from './offboardingDates';

export const SUPER_ADMIN = 'Super Admin';

export interface Result {
	case: SeparationCase;
	errors: string[];
}

const ok = (c: SeparationCase): Result => ({ case: c, errors: [] });
const fail = (c: SeparationCase, ...errors: string[]): Result => ({ case: c, errors });

let seq = 0;
function log(
	c: SeparationCase,
	step: ActivityEntry['step'],
	action: string,
	onBehalfOf: string,
	ctx: ActionCtx = {},
	remarks?: string
): ActivityEntry[] {
	const entry: ActivityEntry = {
		id: `${c.enroll}-${Date.now().toString(36)}-${(seq++).toString(36)}`,
		at: ctx.at ?? nowIso(),
		step,
		action,
		performedBy: ctx.signatory ? `${SUPER_ADMIN} (signatory: ${ctx.signatory})` : SUPER_ADMIN,
		onBehalfOf,
		remarks
	};
	return [entry, ...c.activity];
}

function ownerOf(c: SeparationCase, key: StepKey): string {
	return stepDef(key).owner(c);
}

// --- Derivations --------------------------------------------------------------

const DONE: StepState['status'][] = ['completed', 'skipped'];

export function isStepDone(c: SeparationCase, key: StepKey): boolean {
	return DONE.includes(c.steps[key].status);
}

export function activeSteps(c: SeparationCase): StepKey[] {
	return STEP_ORDER.filter((k) => c.steps[k].status === 'in-progress');
}

export function applicableSteps(c: SeparationCase): StepKey[] {
	return STEP_ORDER.filter((k) => c.steps[k].status !== 'skipped');
}

export function stepProgress(c: SeparationCase): { done: number; total: number } {
	const steps = applicableSteps(c);
	return { done: steps.filter((k) => c.steps[k].status === 'completed').length, total: steps.length };
}

export function overallStatusOf(c: SeparationCase): OverallStatus {
	if (c.status !== 'Active') return c.status;
	const first = activeSteps(c)[0];
	switch (first) {
		case 'topsheet':
		case 'billing':
			return 'In Settlement';
		case 'iac':
			return 'In Audit';
		case 'approvals':
			return 'In Approval';
		case 'payment':
			return 'Payment';
		case 'closure':
			return 'Closure';
		default:
			return 'In Clearance';
	}
}

export function isPaid(c: SeparationCase): boolean {
	return c.steps.payment.status === 'completed';
}

/** Recomputes derived fields; called after every mutation */
export function finalize(c: SeparationCase): SeparationCase {
	const next = { ...c };
	next.settlement = computeTopSheet(next);
	next.overallStatus = overallStatusOf(next);
	const active = activeSteps(next);
	next.currentStage =
		next.status !== 'Active'
			? next.status
			: active.map((k) => stepDef(k).name).join(' + ') || 'Awaiting next step';
	next.exitInterviewSubmitted = next.work['handover.exitInterview'] === true;
	return next;
}

function hasValue(v: WorkValue | undefined): boolean {
	if (v === undefined || v === null) return false;
	if (typeof v === 'boolean') return v;
	if (typeof v === 'number') return Number.isFinite(v);
	return v.trim() !== '';
}

/** Mandatory items still pending for a step (empty = gate met) */
export function stepMissing(c: SeparationCase, key: StepKey): string[] {
	const missing = stepDef(key)
		.workItems(c)
		.filter((i) => i.required && !hasValue(c.work[i.id]))
		.map((i) => i.label);

	if (key === 'clearance') {
		for (const d of c.clearances) if (d.status !== 'Cleared') missing.push(`${d.name} clearance`);
	}
	if (key === 'approvals') {
		for (const r of APPROVAL_ROLES)
			if (!c.approvals.some((a) => a.role === r.role)) missing.push(`${r.label} sign-off`);
	}
	if (key === 'payment' && !c.payment) missing.push('Payment not confirmed');
	if (key === 'acceptance' && c.work['acceptance.noticeDecision'] === 'served') {
		const req = Number(c.work['acceptance.noticeRequired'] ?? 0);
		const served = Number(c.work['acceptance.noticeServed'] ?? 0);
		if (served < req) missing.push('Notice served is short of required: choose a shortfall decision');
	}
	return missing;
}

/** Starts every upcoming step whose dependencies are done; non-applicable steps are skipped */
function startReady(c: SeparationCase, at: string): SeparationCase {
	const steps = { ...c.steps };
	let changed = true;
	while (changed) {
		changed = false;
		for (const def of STEPS) {
			const st = steps[def.key];
			if (st.status !== 'upcoming') continue;
			if (!STEP_DEPS[def.key].every((d) => DONE.includes(steps[d].status))) continue;
			steps[def.key] = def.appliesTo(c)
				? { status: 'in-progress', startedAt: at }
				: { status: 'skipped', startedAt: at, completedAt: at };
			changed = true;
		}
	}
	return { ...c, steps };
}

function guardActive(c: SeparationCase): string[] {
	return c.status === 'Active' ? [] : [`Case is ${c.status.toLowerCase()} and read-only`];
}

function guardStep(c: SeparationCase, key: StepKey): string[] {
	const g = guardActive(c);
	if (g.length) return g;
	return c.steps[key].status === 'in-progress' ? [] : [`${stepDef(key).name} is not in progress`];
}

// --- Case initiation ------------------------------------------------------------

export interface InitiateInput {
	enroll: string;
	employeeCode: string;
	name: string;
	designation: string;
	department: string;
	unit: SeparationCase['unit'];
	jobstation: string;
	joiningDate: string;
	lastWorkingDay: string;
	officeContact: string;
	personalContact: string;
	bankAccountNo: string;
	bankName: string;
	branchName: string;
	separationType: SeparationType;
	route: Route;
	managementGrade: boolean;
	pay: PayInputs;
	/** Prefilled work items (e.g. notice period, nominee, order ref) */
	work?: Record<string, WorkValue>;
}

export function initiateCase(input: InitiateInput, ctx: ActionCtx = {}): Result {
	const missing: string[] = [];
	if (!input.name.trim()) missing.push('Employee name');
	if (!input.employeeCode.trim()) missing.push('Employee code');
	if (!input.separationType) missing.push('Separation type');
	if (!input.route) missing.push('Route');
	if (!dateOnly(input.lastWorkingDay)) missing.push(input.separationType === 'Death' ? 'Date of death' : 'Last working day');

	const at = ctx.at ?? nowIso();
	const steps = Object.fromEntries(STEP_ORDER.map((k) => [k, { status: 'upcoming' }])) as Record<StepKey, StepState>;
	let c: SeparationCase = {
		...input,
		lastWorkingDay: dateOnly(input.lastWorkingDay) ?? input.lastWorkingDay,
		initiatedAt: at,
		status: 'Active',
		steps,
		work: { 'acceptance.clearanceForm': input.route, ...(input.work ?? {}) },
		clearances: clearanceDeptsFor(input.route),
		exitInterviewSubmitted: false,
		adjustments: [],
		approvals: [],
		activity: [],
		settlement: undefined as never,
		overallStatus: 'In Clearance',
		currentStage: ''
	};
	if (missing.length) return fail(finalize(c), ...missing.map((m) => `${m} is required`));

	c = startReady(c, at);
	c.activity = log(c, 'case', `Case initiated · ${input.separationType} · ${input.route} route`, 'HR Department', ctx);
	return ok(finalize(c));
}

// --- Generic step work ------------------------------------------------------------

export function setWorkItem(c: SeparationCase, id: string, value: WorkValue): Result {
	const key = stepOfItem(id);
	const errors = guardStep(c, key);
	if (errors.length) return fail(c, ...errors);
	const next: SeparationCase = { ...c, work: { ...c.work, [id]: value } };
	return ok(finalize(next));
}

export function setRoute(c: SeparationCase, route: Route, ctx: ActionCtx = {}): Result {
	const errors = guardActive(c);
	if (c.steps.acceptance.status === 'completed') errors.push('Route is locked after HR acceptance');
	if (errors.length) return fail(c, ...errors);
	if (route === c.route) return ok(c);
	const next: SeparationCase = {
		...c,
		route,
		clearances: clearanceDeptsFor(route, c.clearances),
		work: { ...c.work, 'acceptance.clearanceForm': route }
	};
	next.activity = log(next, 'case', `Route changed ${c.route} → ${route}`, 'HR Department', ctx);
	return ok(finalize(next));
}

export function completeStep(c: SeparationCase, key: StepKey, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, key);
	if (errors.length) return fail(c, ...errors);
	const missing = stepMissing(c, key);
	if (missing.length) return fail(c, ...missing.map((m) => `Pending: ${m}`));

	const at = ctx.at ?? nowIso();
	let next: SeparationCase = {
		...c,
		steps: { ...c.steps, [key]: { ...c.steps[key], status: 'completed', completedAt: at } }
	};

	if (key === 'acceptance') {
		const lwd = dateOnly(String(c.work['acceptance.confirmedLwd'] ?? ''));
		if (lwd) next.lastWorkingDay = lwd;
	}
	if (key === 'topsheet') {
		next.steps.topsheet = { ...next.steps.topsheet, returnedBy: undefined, returnQuery: undefined };
	}

	const def = stepDef(key);
	next.activity = log(
		next,
		key,
		key === 'topsheet' && c.steps.topsheet.returnedBy ? `${def.name} resubmitted` : `${def.name} completed`,
		def.owner(c),
		ctx
	);

	if (key === 'closure') {
		next.status = 'Closed';
		next.activity = log(next, 'case', 'Case closed', 'HR Department', ctx);
	} else {
		next = startReady(next, at);
	}
	return ok(finalize(next));
}

// --- Return, reopen, withdraw -----------------------------------------------------

const RETURN_RESETS: StepKey[] = ['billing', 'iac', 'approvals'];

export function returnToHr(c: SeparationCase, from: StepKey, query: string, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, from);
	if (!stepDef(from).canReturn) errors.push(`${stepDef(from).name} cannot return the file`);
	if (!query.trim()) errors.push('A query is required to return the file');
	if (errors.length) return fail(c, ...errors);

	const at = ctx.at ?? nowIso();
	const steps = { ...c.steps };
	for (const k of RETURN_RESETS) steps[k] = { status: 'upcoming' };
	steps.topsheet = { status: 'in-progress', startedAt: at, returnedBy: from, returnQuery: query.trim() };

	const next: SeparationCase = {
		...c,
		steps,
		approvals: [],
		work: { ...c.work, 'iac.headAck': false, 'topsheet.crossCheck': false }
	};
	next.activity = log(next, from, 'Returned to HR', ownerOf(c, from), ctx, query.trim());
	return ok(finalize(next));
}

/** A completed step can be reopened only when nothing downstream of it is completed */
export function canReopen(c: SeparationCase, key: StepKey): boolean {
	return (
		c.status === 'Active' &&
		c.steps[key].status === 'completed' &&
		downstreamOf(key).every((k) => c.steps[k].status !== 'completed')
	);
}

export function reopenStep(c: SeparationCase, key: StepKey, reason: string, ctx: ActionCtx = {}): Result {
	const errors: string[] = [];
	if (!canReopen(c, key)) errors.push(`${stepDef(key).name} cannot be reopened`);
	if (!reason.trim()) errors.push('A reason is required to reopen a step');
	if (errors.length) return fail(c, ...errors);

	const at = ctx.at ?? nowIso();
	const steps = { ...c.steps, [key]: { status: 'in-progress', startedAt: at } as StepState };
	const reset = downstreamOf(key);
	for (const k of reset) steps[k] = { status: 'upcoming' };

	const next: SeparationCase = { ...c, steps };
	if (key === 'approvals' || reset.includes('approvals')) next.approvals = [];
	if (key === 'payment' || reset.includes('payment')) next.payment = undefined;
	next.activity = log(next, key, `${stepDef(key).name} reopened`, SUPER_ADMIN, ctx, reason.trim());
	return ok(finalize(next));
}

export function canWithdraw(c: SeparationCase): boolean {
	return c.status === 'Active' && c.steps.topsheet.status === 'upcoming';
}

export function withdrawCase(
	c: SeparationCase,
	kind: Extract<CaseStatus, 'Withdrawn' | 'Cancelled'>,
	reason: string,
	ctx: ActionCtx = {}
): Result {
	const errors: string[] = [];
	if (!canWithdraw(c)) errors.push('Cases can only be withdrawn or cancelled before the top sheet starts');
	if (!reason.trim()) errors.push('A reason is required');
	if (errors.length) return fail(c, ...errors);
	const next: SeparationCase = { ...c, status: kind, statusReason: reason.trim() };
	next.activity = log(next, 'case', kind === 'Withdrawn' ? 'Resignation withdrawn' : 'Case cancelled', 'HR Department', ctx, reason.trim());
	return ok(finalize(next));
}

// --- Step 3: exit interview ---------------------------------------------------------

export function recordExitInterview(c: SeparationCase, data: ExitInterviewData, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, 'handover');
	if (!data.date) errors.push('Interview date is required');
	if (!data.conductedBy.trim()) errors.push('Conducted by is required');
	if (errors.length) return fail(c, ...errors);
	const next: SeparationCase = {
		...c,
		work: {
			...c.work,
			'handover.exitInterview': true,
			'handover.exitMedium': data.medium,
			'handover.exitDate': data.date,
			'handover.exitBy': data.conductedBy.trim()
		}
	};
	next.activity = log(next, 'handover', `Exit interview recorded (${data.medium})`, 'HR Department', ctx, `Conducted by ${data.conductedBy.trim()}`);
	return ok(finalize(next));
}

// --- Step 4: departmental clearances --------------------------------------------------

function patchClearance(c: SeparationCase, deptId: DeptId, patch: (d: SeparationCase['clearances'][number]) => SeparationCase['clearances'][number]): SeparationCase {
	return { ...c, clearances: c.clearances.map((d) => (d.deptId === deptId ? patch(d) : d)) };
}

function guardClearance(c: SeparationCase, deptId: DeptId): string[] {
	const errors = guardStep(c, 'clearance');
	const d = c.clearances.find((x) => x.deptId === deptId);
	if (!d) errors.push('Unknown department');
	else if (d.status === 'Cleared') errors.push(`${d.name} is already cleared`);
	return errors;
}

export function setClearanceCheck(c: SeparationCase, deptId: DeptId, checkId: string, value: boolean): Result {
	const errors = guardClearance(c, deptId);
	if (errors.length) return fail(c, ...errors);
	return ok(finalize(patchClearance(c, deptId, (d) => ({ ...d, checks: { ...d.checks, [checkId]: value } }))));
}

export function setClearanceAmount(c: SeparationCase, deptId: DeptId, amount: number): Result {
	const errors = guardClearance(c, deptId);
	const kind = clearanceAmountKind(deptId);
	if (!kind) errors.push('This department records no amount');
	if (!(amount >= 0)) errors.push('Amount must be zero or more');
	if (errors.length) return fail(c, ...errors);
	return ok(
		finalize(
			patchClearance(c, deptId, (d) => ({
				...d,
				...(kind === 'damage' ? { damageValue: amount } : { duesAmount: amount }),
				status: amount > 0 ? 'Action Required' : 'Pending',
				resolution: amount > 0 ? d.resolution : undefined
			}))
		)
	);
}

export function setClearanceResolution(c: SeparationCase, deptId: DeptId, resolution: ClearanceResolution): Result {
	const errors = guardClearance(c, deptId);
	if (errors.length) return fail(c, ...errors);
	return ok(finalize(patchClearance(c, deptId, (d) => ({ ...d, resolution }))));
}

/** Finance signs after every other unit */
export function clearanceLockedBy(c: SeparationCase, deptId: DeptId): string[] {
	if (deptId !== 'finance') return [];
	return c.clearances.filter((d) => d.deptId !== 'finance' && d.status !== 'Cleared').map((d) => d.name);
}

export function clearanceMissing(c: SeparationCase, deptId: DeptId): string[] {
	const d = c.clearances.find((x) => x.deptId === deptId);
	if (!d || d.status === 'Cleared') return [];
	const missing = clearanceChecklist(deptId)
		.filter((i) => !d.checks[i.id])
		.map((i) => i.label);
	if (clearanceAmount(d) > 0) {
		if (!d.resolution) missing.push('Choose how the amount is settled');
		else if (d.resolution.method === 'cash' && !d.resolution.receiptRef?.trim()) missing.push('Money receipt reference for cash settlement');
	}
	const locked = clearanceLockedBy(c, deptId);
	if (locked.length) missing.push(`Waiting on ${locked.join(', ')}`);
	return missing;
}

export function clearDepartment(c: SeparationCase, deptId: DeptId, ctx: ActionCtx = {}): Result {
	const errors = guardClearance(c, deptId);
	if (errors.length) return fail(c, ...errors);
	const missing = clearanceMissing(c, deptId);
	if (missing.length) return fail(c, ...missing.map((m) => `Pending: ${m}`));

	const at = ctx.at ?? nowIso();
	const d = c.clearances.find((x) => x.deptId === deptId)!;
	const amount = clearanceAmount(d);
	const fmt = (n: number) => '৳ ' + n.toLocaleString('en-IN');
	const remarks =
		amount === 0
			? 'No dues'
			: d.resolution?.method === 'deduct'
				? `${fmt(amount)} to be deducted from final settlement`
				: `${fmt(amount)} settled in cash (receipt ${d.resolution?.receiptRef})`;

	let next = patchClearance(c, deptId, (x) => ({
		...x,
		status: 'Cleared',
		remarks,
		clearedAt: at,
		clearedBy: ctx.signatory ? `${ctx.signatory} (via ${SUPER_ADMIN})` : SUPER_ADMIN
	}));
	next.activity = log(next, 'clearance', `${d.name} cleared`, DEPT_DEFS[deptId].name, ctx, remarks);
	return ok(finalize(next));
}

// --- Step 5: top sheet adjustments -----------------------------------------------------

export function addAdjustment(c: SeparationCase, adj: Omit<TopSheetAdjustment, 'id'>, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, 'topsheet');
	if (!adj.label.trim()) errors.push('Adjustment label is required');
	if (!(adj.amount > 0)) errors.push('Adjustment amount must be greater than zero');
	if (!adj.remark.trim()) errors.push('A remark is required for manual adjustments');
	if (errors.length) return fail(c, ...errors);
	const item: TopSheetAdjustment = { ...adj, label: adj.label.trim(), remark: adj.remark.trim(), id: `adj-${Date.now().toString(36)}-${seq++}` };
	const next: SeparationCase = { ...c, adjustments: [...c.adjustments, item] };
	next.activity = log(next, 'topsheet', `Adjustment added: ${item.label} (${adj.kind === 'earning' ? '+' : '−'}৳ ${adj.amount.toLocaleString('en-IN')})`, 'HR Department', ctx, item.remark);
	return ok(finalize(next));
}

export function removeAdjustment(c: SeparationCase, id: string, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, 'topsheet');
	if (errors.length) return fail(c, ...errors);
	const item = c.adjustments.find((a) => a.id === id);
	if (!item) return fail(c, 'Adjustment not found');
	const next: SeparationCase = { ...c, adjustments: c.adjustments.filter((a) => a.id !== id) };
	next.activity = log(next, 'topsheet', `Adjustment removed: ${item.label}`, 'HR Department', ctx);
	return ok(finalize(next));
}

// --- Step 8: approvals ------------------------------------------------------------------

export function nextApprovalRole(c: SeparationCase): ApprovalRole | undefined {
	return APPROVAL_ROLES.find((r) => !c.approvals.some((a) => a.role === r.role))?.role;
}

export function recordApproval(c: SeparationCase, role: ApprovalRole, name: string, remarks: string, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, 'approvals');
	const expected = nextApprovalRole(c);
	if (role !== expected) {
		const label = APPROVAL_ROLES.find((r) => r.role === expected)?.label;
		errors.push(label ? `${label} must sign first` : 'All approvals are already recorded');
	}
	if (!name.trim()) errors.push('Approver name is required');
	if (errors.length) return fail(c, ...errors);
	const at = ctx.at ?? nowIso();
	const label = APPROVAL_ROLES.find((r) => r.role === role)!.label;
	const next: SeparationCase = {
		...c,
		approvals: [...c.approvals, { role, name: name.trim(), at, remarks: remarks.trim() || undefined }]
	};
	next.activity = log(next, 'approvals', `${label} signed (${name.trim()})`, label, ctx, remarks.trim() || undefined);
	return ok(finalize(next));
}

// --- Step 9: payment ------------------------------------------------------------------------

export function defaultPayee(c: SeparationCase): string {
	return isDeath(c) ? String(c.work['notice.nominee'] ?? '') : c.name;
}

export function confirmPayment(c: SeparationCase, p: Omit<PaymentRecord, 'at' | 'recovery'>, ctx: ActionCtx = {}): Result {
	const errors = guardStep(c, 'payment');
	const net = c.settlement.netPayable;
	const recovery = net < 0;
	const expected = Math.abs(net);
	if (!p.payee.trim()) errors.push(isDeath(c) ? 'Nominee / legal heir is required' : 'Payee is required');
	if (!p.reference.trim()) errors.push(recovery ? 'Recovery receipt reference is required' : 'Cheque / transaction reference is required');
	if (Math.round(p.amount) !== Math.round(expected))
		errors.push(`Amount must equal the approved ${recovery ? 'recoverable amount' : 'net payable'} (৳ ${expected.toLocaleString('en-IN')})`);
	if (errors.length) return fail(c, ...errors);

	const at = ctx.at ?? nowIso();
	let next: SeparationCase = {
		...c,
		payment: { ...p, payee: p.payee.trim(), reference: p.reference.trim(), at, recovery }
	};
	next.activity = log(
		next,
		'payment',
		recovery ? `Recovery received (${p.reference.trim()})` : `${p.mode} payment confirmed (${p.reference.trim()})`,
		'Accounts & Finance',
		ctx,
		`৳ ${expected.toLocaleString('en-IN')} · ${recovery ? 'from' : 'to'} ${p.payee.trim()}`
	);
	const done = completeStep(next, 'payment', ctx);
	return done.errors.length ? fail(c, ...done.errors) : done;
}

// --- KPIs ---------------------------------------------------------------------------------------

export function computeKpis(records: SeparationCase[], fallback: OffboardingKPIs): OffboardingKPIs {
	const active = records.filter((r) => r.status === 'Active');
	const paid = records.filter((r) => isPaid(r) && (r.status === 'Active' || r.status === 'Closed'));
	const total = paid.reduce((s, r) => s + Math.max(0, r.settlement.netPayable), 0);
	return {
		activeSeparations: active.length,
		pendingClearances: active.filter((r) => r.overallStatus === 'In Clearance').length,
		readyForAudit: active.filter((r) => ['In Settlement', 'In Audit', 'In Approval'].includes(r.overallStatus)).length,
		totalDisbursedMonth: total > 0 ? total : fallback.totalDisbursedMonth,
		disbursedCount: paid.length > 0 ? paid.length : fallback.disbursedCount
	};
}
