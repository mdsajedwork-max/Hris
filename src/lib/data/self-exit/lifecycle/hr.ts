// HR actions (FRD steps 3, 4, 8, 12 and exceptions). Plain functions over a case, like the other lifecycle modules.
import { addWorkingDays, formatDate } from '../../offboardingDates';
import type { ExitInterview, ExitRequest, ExitType, FileMeta, NoticeDecision } from '../types';
import { createRequest, type Ctx, type NewRequest } from './core';
import { acceptRequest, setExitInterview } from './exitTasks';
import { closeCase } from './settlement';
import { startDeathCase, type DeathReport } from './routing';

const HR = 'HR Department';

/** Step 3: HR fixes the approved last working day and notice decision, then accepts */
export function acceptWithDecision(r: ExitRequest, input: { lastDay: string; decision: NoticeDecision }, ctx: Ctx) {
	r.lastDay = input.lastDay;
	r.hold = undefined;
	acceptRequest(r, ctx);
	if (r.accepted) r.accepted.decision = input.decision;
}

export function holdRequest(r: ExitRequest, reason: string, ctx: Ctx) {
	r.hold = { reason, at: ctx.now };
	ctx.emit('step', `HR put your resignation on hold: ${reason}`, HR);
}

/** A rejected resignation closes the case; it is recorded as withdrawn so nothing downstream opens */
export function rejectRequest(r: ExitRequest, reason: string, ctx: Ctx) {
	r.rejection = { reason, at: ctx.now };
	r.withdrawn = true;
	r.closed = true;
	ctx.emit('step', `HR did not accept your resignation: ${reason}`, HR);
}

export function scheduleInterview(r: ExitRequest, input: Required<Pick<ExitInterview, 'date' | 'mode' | 'interviewer' | 'template'>>, ctx: Ctx) {
	setExitInterview(r, { ...input, status: 'scheduled' }, ctx);
	ctx.emit('step', `Exit interview scheduled for ${formatDate(input.date)}`, HR);
}

export function completeInterview(r: ExitRequest, notes: string, ctx: Ctx) {
	setExitInterview(r, { status: 'done', notes: notes.trim() || undefined }, ctx);
}

export function setCrossCheck(r: ExitRequest, id: string, value: boolean) {
	r.crossCheck = { ...r.crossCheck, [id]: value };
}

export function setClosing(r: ExitRequest, id: string, value: boolean) {
	r.closing = { ...r.closing, [id]: value };
}

export function acknowledgeCorrection(r: ExitRequest, ctx: Ctx) {
	if (!r.correction) return;
	r.correction = undefined;
	ctx.emit('step', 'HR corrected your details', HR);
}

/** Head of HR and GCPO decide on a negative net: write off, or follow up for recovery */
export function decideRecovery(r: ExitRequest, decision: 'writeOff' | 'followUp', ctx: Ctx) {
	r.recovery = { decision, at: ctx.now };
	ctx.emit('settlement', decision === 'writeOff' ? 'Head of HR and GCPO wrote off the recoverable amount' : 'Finance will follow up on the recoverable amount', 'Head of HR, GCPO');
}

export function issueCertificate(r: ExitRequest, ctx: Ctx) {
	if (!r.certificateRequested || r.certificateIssued) return;
	r.certificateIssued = true;
	ctx.emit('step', 'HR issued your experience certificate', HR);
}

export function addNomineeDocument(r: ExitRequest, file: FileMeta, ctx: Ctx) {
	if (!r.death) return;
	r.death.documents = [...(r.death.documents ?? []), file];
	ctx.emit('step', `Nominee document added: ${file.name}`, HR);
}

export function closeByHr(r: ExitRequest, ctx: Ctx) {
	r.closing = { inactive: true, letter: true, archive: true, ...r.closing };
	closeCase(r, ctx);
}

// --- Starting cases HR initiates ------------------------------------------------------------

export interface StartInput {
	type: ExitType;
	profile: NewRequest['profile'];
	route: NewRequest['route'];
	date: string;
	nominee?: string;
	orderRef?: string;
}

/** Dismissal, discharge, termination and retirement: employee steps 1 to 3 are skipped, the same clearance and settlement path follows */
export function startHrCase(input: StartInput, reporter: string, ctx: Ctx): ExitRequest {
	if (input.type === 'Death') {
		const report: DeathReport = { profile: input.profile, route: input.route, date: input.date, reporter, nominee: input.nominee ?? '' };
		return startDeathCase(report, ctx);
	}
	const r = createRequest(
		{
			profile: input.profile,
			route: input.route,
			lastDay: input.date,
			reason: input.type,
			letter: { name: input.orderRef ? `Order ${input.orderRef}` : `${input.type} order`, size: 0, type: 'text/plain' },
			form: {},
			ownerId: `case-${Math.random().toString(36).slice(2, 8)}`,
			exitType: input.type
		},
		ctx
	);
	if (input.orderRef) r.order = { reference: input.orderRef, date: ctx.today };
	r.routing = { at: ctx.now, by: reporter };
	ctx.emit('step', `${reporter} started a ${input.type.toLowerCase()} case${input.orderRef ? ` (order ${input.orderRef})` : ''}`, reporter);
	acceptRequest(r, ctx);
	if (r.accepted) r.accepted.decision = 'waived';
	r.exitInterview = { ...r.exitInterview, status: 'scheduled', date: addWorkingDays(ctx.today, 2), mode: 'face-to-face' };
	return r;
}
