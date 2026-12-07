// Actions for the Exit tasks stage: HR acceptance, exit interview, handover, clearances (FR-CLR, FR-EXI).
import { addWorkingDays, dateOnly, formatDate } from '../../offboardingDates';
import { buildClearances, clearanceOf, gateOpen, isReleased, releaseBlocker } from '../clearance';
import { money } from '../format';
import { clearanceFormRecipient } from '../handover';
import { noticeStatus } from '../notice';
import { currentStageKey } from '../stages';
import type { ExitInterview, ExitRequest, FileMeta, FinanceLine, NoticeDecision } from '../types';
import { moveToStage, type Ctx } from './core';

/** Moves to Settlement when nothing blocks it any more (FR-CLR-11) */
export function openGateIfReady(r: ExitRequest, ctx: Ctx) {
	if (currentStageKey(r) !== 'exitTasks' || !gateOpen(r)) return;
	moveToStage(r, 'settlement', ctx);
	ctx.emit('settlement', 'Everything is cleared. HR is preparing your settlement', 'HR Department');
}

/** HR accepts: fixes the last working day and notice decision, schedules the exit interview, opens all clearances at once */
export function acceptRequest(r: ExitRequest, ctx: Ctx) {
	const n = noticeStatus(dateOnly(r.submittedAt)!, r.lastDay, r.profile.jobType);
	const decision: NoticeDecision = n.shortfall > 0 ? 'shortfall' : 'served';
	r.accepted = { at: ctx.now, lastDay: r.lastDay, decision, noticeRequired: n.required, noticeServed: n.served };
	r.exitInterview = { ...r.exitInterview, status: 'scheduled', date: addWorkingDays(ctx.today, 2), mode: 'face-to-face' };
	r.clearances = buildClearances(r.profile, r.route, ctx.now);
	moveToStage(r, 'exitTasks', ctx);
	ctx.emit('step', `HR accepted your resignation. Last working day ${formatDate(r.lastDay)}`, 'HR Department');
	ctx.emit('step', `Exit interview scheduled for ${formatDate(r.exitInterview.date)}`, 'HR Department');
}

/** The employee sends their exit interview answers; HR reads them and records the interview as done */
export function answerInterview(r: ExitRequest, answers: Record<string, string>, ctx: Ctx) {
	if (r.exitInterview.status === 'done') return;
	r.exitInterview = { ...r.exitInterview, answers: { ...answers }, answeredAt: ctx.now };
	ctx.emit('step', 'You sent your exit interview answers to HR', r.profile.fullName);
}

export function setExitInterview(r: ExitRequest, patch: Partial<ExitInterview>, ctx: Ctx) {
	r.exitInterview = { ...r.exitInterview, ...patch };
	if (patch.status === 'done') ctx.emit('step', 'Your exit interview is complete', 'HR Department');
	openGateIfReady(r, ctx);
}

/** What a department adds when it releases: IT's damage, Accounts' stated lines */
export interface ClearanceDetails {
	damageValue?: number;
	lines?: FinanceLine[];
}

export type ClearanceResult =
	| { status: 'cleared'; details?: ClearanceDetails }
	| { status: 'dues'; amount: number; comment: string; details?: ClearanceDetails }
	| { status: 'rejected'; comment: string; details?: ClearanceDetails };

/** A department releases or rejects its clearance. Dues need an amount and comment (FR-CLR-04). */
export function setClearanceResult(r: ExitRequest, id: string, result: ClearanceResult, ctx: Ctx) {
	const t = clearanceOf(r, id);
	if (!t) return;
	// Cleared needs every checklist item ticked; dues and rejected may release with items open (they carry a comment)
	if (result.status === 'cleared' && releaseBlocker(t)) return;
	t.status = result.status;
	if (result.details) Object.assign(t, result.details);
	t.releasedAt = result.status === 'rejected' ? undefined : ctx.now;
	if (result.status === 'cleared') {
		ctx.emit('clearance', `${t.label} cleared you`, t.owner);
	} else if (result.status === 'dues') {
		t.duesAmount = result.amount;
		t.comment = result.comment;
		ctx.emit('clearance', `${t.label} cleared you with dues of ${money(result.amount)}`, t.owner);
	} else {
		t.comment = result.comment;
		ctx.emit('clearance', `${t.label} rejected your clearance: ${result.comment}`, t.owner);
	}
	openGateIfReady(r, ctx);
}

/** The employee answers a rejected clearance; the department looks again */
export function resolveClearance(r: ExitRequest, id: string, note: string, ctx: Ctx) {
	const t = clearanceOf(r, id);
	if (!t || t.status !== 'rejected' || !note.trim()) return;
	t.status = 'progress';
	t.comment = note.trim();
	ctx.emit('reply', `You answered ${t.label}: ${note.trim()}`, 'You', false);
}

// --- Checklist items (clearance-checklist-templates): only while the clearance is not released ---

/** Ticks or unticks an item, or records its damage value */
export function setItem(r: ExitRequest, clearanceId: string, itemId: string, patch: { done?: boolean; damageValue?: number }) {
	const t = clearanceOf(r, clearanceId);
	const item = t?.items?.find((i) => i.id === itemId);
	if (!t || !item || isReleased(t)) return;
	if (patch.done !== undefined) item.done = patch.done;
	if ('damageValue' in patch) item.damageValue = patch.damageValue || undefined;
}

/** Sample data and the simulator: tick every item, as a department would before clearing */
export function tickAllItems(r: ExitRequest, clearanceId: string) {
	for (const i of clearanceOf(r, clearanceId)?.items ?? []) i.done = true;
}

/** The department adds an item for this employee; the case history says who */
export function addItem(r: ExitRequest, clearanceId: string, label: string, by: string, ctx: Ctx) {
	const t = clearanceOf(r, clearanceId);
	const text = label.trim();
	if (!t || !text || isReleased(t)) return;
	(t.items ??= []).push({ id: `${clearanceId}-x${Date.now()}`, label: text, done: false, addedBy: by });
	ctx.emit('clearance', `${t.label} added "${text}" to your checklist`, by, false);
}

/** The department removes an item that does not apply to this employee */
export function removeItem(r: ExitRequest, clearanceId: string, itemId: string, by: string, ctx: Ctx) {
	const t = clearanceOf(r, clearanceId);
	const item = t?.items?.find((i) => i.id === itemId);
	if (!t || !item || isReleased(t)) return;
	t.items = t.items!.filter((i) => i.id !== itemId);
	ctx.emit('clearance', `${t.label} removed "${item.label}" from your checklist`, by, false);
}

export function attachDistributorLetter(r: ExitRequest, file: FileMeta, ctx: Ctx) {
	const t = clearanceOf(r, 'distributor');
	if (!t) return;
	t.letter = file;
	t.verification = undefined;
	t.comment = undefined;
	t.status = 'progress';
	t.receivedAt = ctx.now;
	ctx.emit('step', 'You uploaded the distributor clearance. RSM or ASM will verify it', 'You', false);
}

/** RSM/ASM verifies the distributor's letter, which releases the Distributor row (FR-CLR-08) */
export function verifyDistributor(r: ExitRequest, by: string, ctx: Ctx) {
	const t = clearanceOf(r, 'distributor');
	if (!t?.letter) return;
	t.verification = { state: 'verified', by, at: ctx.now };
	t.status = 'cleared';
	t.releasedAt = ctx.now;
	ctx.emit('clearance', `${by} verified your distributor clearance letter`, by);
	openGateIfReady(r, ctx);
}

/** RSM/ASM rejects the letter; the employee uploads a corrected one */
export function rejectDistributorLetter(r: ExitRequest, by: string, reason: string, ctx: Ctx) {
	const t = clearanceOf(r, 'distributor');
	if (!t?.letter || !reason.trim()) return;
	t.verification = { state: 'rejected', by, at: ctx.now, reason: reason.trim() };
	t.status = 'rejected';
	t.comment = reason.trim();
	t.releasedAt = undefined;
	ctx.emit('clearance', `${by} rejected your distributor letter: ${reason.trim()}`, by);
}

/** Signs and submits the clearance form with the handover (FR-CLR-09). Validation lives in handover.ts. */
export function submitHandover(r: ExitRequest, ctx: Ctx) {
	r.handover.submittedAt = ctx.now;
	const sup = clearanceOf(r, 'supervisor');
	if (sup) sup.receivedAt = ctx.now;
	ctx.emit('step', `You signed and submitted your clearance form to ${clearanceFormRecipient(r.route)}`, 'You', false);
	openGateIfReady(r, ctx);
}

export function acknowledgeSuccessor(r: ExitRequest, ctx: Ctx) {
	const name = String(r.handover.draft.successor ?? '').trim() || 'Your successor';
	r.handover.successorAck = { name, at: ctx.now };
	ctx.emit('step', `${name} acknowledged the handover`, name);
}

/** Head of HR lets settlement start before every clearance is released, with a reason (FR-CLR-11) */
export function grantGateException(r: ExitRequest, reason: string, ctx: Ctx) {
	r.gateException = { reason, at: ctx.now };
	ctx.emit('settlement', `Head of HR allowed settlement to start: ${reason}`, 'Head of HR');
	openGateIfReady(r, ctx);
}
