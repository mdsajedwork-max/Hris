// The signed-in employee's view of their own case. Reads are derived from pure modules (SLA, notices,
// estimate, gate); writes delegate to lifecycle actions through the shared case registry.
import { dateOnly } from '../offboardingDates';
import { ME } from './config';
import { registry } from '../exit-cases/registry.svelte';
import { gateBlockers } from './clearance';
import { estimateForRequest } from './estimate';
import { handoverWindow } from './handover';
import { buildNotices } from './notices';
import { planSla, stageTarget } from './sla';
import { isSuccess, stageStates } from './stages';
import type { ExitInterview, ExitRequest, FileMeta, PaymentType } from './types';
import { createRequest, type Ctx, type NewRequest } from './lifecycle/core';
import * as conversation from './lifecycle/conversation';
import * as tasks from './lifecycle/exitTasks';
import * as settlement from './lifecycle/settlement';
import { advance, stepBack } from './lifecycle/simulate';

class ExitRequestStore {
	get ready() {
		return registry.ready;
	}
	/** The employee's own case, or null before they submit */
	get current(): ExitRequest | null {
		return registry.mine;
	}
	get today() {
		return registry.today;
	}

	// --- Derived reads -------------------------------------------------------------------------
	openFixes = $derived(this.current ? conversation.openFixes(this.current) : []);
	unreadComments = $derived(this.current?.comments.filter((c) => !c.read && !c.mine) ?? []);
	success = $derived(!!this.current && isSuccess(this.current));
	states = $derived(stageStates(this.current));
	plan = $derived(this.current ? planSla(this.current) : []);
	target = $derived(this.current ? stageTarget(this.current, this.plan) : {});
	notices = $derived(this.current ? buildNotices(this.current, this.today) : []);
	blockers = $derived(this.current ? gateBlockers(this.current) : []);
	window = $derived(this.current ? handoverWindow(this.current.lastDay, this.today, this.current.handover.submittedAt) : null);
	estimate = $derived(this.current ? (this.current.topSheets.at(-1)?.estimate ?? estimateForRequest(this.current)) : null);

	// --- Storage -------------------------------------------------------------------------------
	load = () => registry.load();
	persist = () => registry.persist();

	/** Runs a lifecycle action on the employee's case and saves */
	private act(fn: (r: ExitRequest, ctx: Ctx) => void) {
		if (this.current) registry.act(ME, fn);
	}

	// --- Employee actions ----------------------------------------------------------------------
	create(input: NewRequest) {
		registry.add((ctx) => createRequest(input, ctx));
	}

	submitHandover = () => this.act((r, c) => tasks.submitHandover(r, c));
	resolveClearance = (id: string, note: string) => this.act((r, c) => tasks.resolveClearance(r, id, note, c));
	attachDistributorLetter = (file: FileMeta) => this.act((r, c) => tasks.attachDistributorLetter(r, file, c));
	resolveFix = (form: Record<string, unknown>) => this.act((r, c) => conversation.resolveFix(r, form, c));
	addComment = (text: string, stage: number) => this.act((r, c) => conversation.addComment(r, text, stage, c));
	flagCorrection = (note: string) => this.act((r, c) => conversation.flagCorrection(r, note, c));
	withdraw = () => this.act((r, c) => conversation.withdraw(r, c));
	requestWithdrawal = (reason: string) => this.act((r, c) => conversation.requestWithdrawal(r, reason, c));
	answerInterview = (answers: Record<string, string>) => this.act((r, c) => tasks.answerInterview(r, answers, c));
	requestCertificate = () => this.act((r, c) => settlement.requestCertificate(r, c));
	markRead = () => this.act((r) => conversation.markRead(r));

	// --- Dev simulator (stands in for reviewers) -----------------------------------------------
	advance = () => this.act((r, c) => advance(r, c));
	back = () => this.act((r, c) => stepBack(r, c));
	returnForFix = (note: string, steps = [1]) => this.act((r, c) => conversation.returnForFix(r, note, steps, c));
	simulateComment = (text: string) => this.act((r, c) => conversation.addReviewerComment(r, text, c));
	setExitInterview = (patch: Partial<ExitInterview>) => this.act((r, c) => tasks.setExitInterview(r, patch, c));
	clearDept = (id: string, result: tasks.ClearanceResult) => this.act((r, c) => tasks.setClearanceResult(r, id, result, c));
	tickAllItems = (clearanceId: string) => this.act((r) => tasks.tickAllItems(r, clearanceId));
	acknowledgeSuccessor = () => this.act((r, c) => tasks.acknowledgeSuccessor(r, c));
	grantGateException = (reason: string) => this.act((r, c) => tasks.grantGateException(r, reason, c));
	publishTopSheet = (reason: string) => this.act((r, c) => settlement.publishTopSheet(r, reason, c));
	holdApproval = (reason: string) => this.act((r, c) => settlement.holdApproval(r, reason, c));
	resumeApproval = () => this.act((r, c) => settlement.resumeApproval(r, c));
	decideWithdrawal = (approve: boolean) => this.act((r, c) => conversation.decideWithdrawal(r, approve, c));
	setPaymentType = (type: PaymentType) => this.act((r) => (r.paymentType = type));
	shiftToday = (days: number) => registry.shiftToday(days);
	resetClock = () => registry.resetClock();

	reset() {
		registry.remove(ME);
		registry.resetClock();
	}

	/** True when a due date has passed (honours the simulated clock) */
	isOverdue = (due?: string) => !!due && this.today > (dateOnly(due) ?? due);
}

export const exitRequest = new ExitRequestStore();
