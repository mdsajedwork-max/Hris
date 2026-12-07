import {
	CURRENT_USER_ID,
	STAGE_ORDER,
	mockAppraisals,
	mockCycle,
	mockEmployees,
	mockHistory,
	mockTemplates,
	emptyReview,
	type AppraisalCycle,
	type DisputeDecision,
	type Employee,
	type EmployeeAppraisal,
	type PastCycleResult,
	type StageId,
	type TopicDecision,
	type Topic,
	type TopicTemplate
} from '$lib/data/appraisalMockData';
import { finalScore, gradeFor } from '$lib/appraisal/scoring';
import { cloneTopics, topicsValid } from '$lib/appraisal/topics';
import { teamStatus } from '$lib/appraisal/status';

export type SectionId = 'topics' | 'self' | 'result';

export interface MyAction {
	tone: 'action' | 'waiting' | 'done';
	title: string;
	detail: string;
	due?: string;
	target?: SectionId;
	cta?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** DD-Mon-YYYY, matching the seeded dates (en-GB would give "Sept") */
function today(): string {
	const d = new Date();
	return `${String(d.getDate()).padStart(2, '0')}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`;
}

/** Shared in-memory appraisal state for My Appraisal, Team Appraisals and Appraisal Admin */
class AppraisalStore {
	cycle = $state<AppraisalCycle>(structuredClone(mockCycle));
	employees = $state<Employee[]>(structuredClone(mockEmployees));
	appraisals = $state<Record<string, EmployeeAppraisal>>(structuredClone(mockAppraisals));
	history = $state<Record<string, PastCycleResult[]>>(structuredClone(mockHistory));
	templates = $state<TopicTemplate[]>(structuredClone(mockTemplates));
	currentUserId = $state(CURRENT_USER_ID);

	currentUser = $derived(this.employees.find((e) => e.id === this.currentUserId) ?? this.employees[0]);
	directReports = $derived(this.employees.filter((e) => e.supervisorId === this.currentUserId));
	isSupervisor = $derived(this.directReports.length > 0);
	isHr = $derived(this.currentUser.roles.includes('hr'));
	myAppraisal = $derived(this.appraisals[this.currentUserId]);
	stageIndex = $derived(STAGE_ORDER.indexOf(this.cycle.stage));
	currentStage = $derived(this.cycle.stages.find((s) => s.id === this.cycle.stage)!);

	employee(id: string | undefined): Employee | undefined {
		return this.employees.find((e) => e.id === id);
	}

	/** Position of a stage relative to the current one: -1 past, 0 current, 1 upcoming */
	stageState(id: StageId): -1 | 0 | 1 {
		const i = STAGE_ORDER.indexOf(id);
		return i < this.stageIndex ? -1 : i === this.stageIndex ? 0 : 1;
	}

	isAtOrAfter(id: StageId): boolean {
		return this.stageIndex >= STAGE_ORDER.indexOf(id);
	}

	stageEnd(id: StageId): string {
		return this.cycle.stages.find((s) => s.id === id)?.end ?? '';
	}

	// Demo controls
	setStage(id: StageId) {
		this.cycle.stage = id;
		// Topics lock when Topic Review ends; anyone who didn't respond is auto-confirmed
		if (this.isAtOrAfter('self-rating')) {
			for (const a of Object.values(this.appraisals)) {
				if (a.topicReview.status === 'pending') a.topicReview.status = 'confirmed';
			}
		}
	}

	/** Demo switcher: jumping past Setup auto-assigns templates to unassigned employees so later stages stay testable */
	demoSetStage(id: StageId) {
		if (STAGE_ORDER.indexOf(id) > 0) {
			for (const a of Object.values(this.appraisals)) {
				if (a.topics.length === 0) {
					const emp = this.employee(a.employeeId);
					const tpl = this.templates.find((t) => t.id === (emp?.designation.includes('Executive') ? 'tpl-exec' : 'tpl-hr-manager')) ?? this.templates[0];
					if (tpl) this.applyTemplate(a, tpl);
				}
			}
		}
		this.setStage(id);
	}

	setCurrentUser(id: string) {
		if (this.employee(id)) this.currentUserId = id;
	}

	// Topic Review (employee)
	setTopicDecision(topicId: string, decision: TopicDecision) {
		this.myAppraisal.topicReview.decisions[topicId] = decision;
	}

	confirmTopics() {
		const review = this.myAppraisal.topicReview;
		for (const id of Object.keys(review.decisions)) review.decisions[id] = 'ok';
		review.requests = [];
		review.status = 'confirmed';
	}

	requestTopicChanges(requests: { topicId: string; reason: string; suggestion?: string }[]) {
		const review = this.myAppraisal.topicReview;
		review.requests = requests.map((r) => ({ ...r, status: 'pending' as const }));
		review.status = requests.length > 0 ? 'submitted' : 'confirmed';
	}

	// Self-Rating (employee); ratings are saved as a draft on every change
	setSelfRating(topicId: string, value: number | undefined) {
		if (this.myAppraisal.self.submitted) return;
		if (value == null) delete this.myAppraisal.self.ratings[topicId];
		else this.myAppraisal.self.ratings[topicId] = value;
	}

	setSelfComment(topicId: string, text: string) {
		if (this.myAppraisal.self.submitted) return;
		this.myAppraisal.self.comments[topicId] = text;
	}

	submitSelf() {
		this.myAppraisal.self.submitted = true;
		this.myAppraisal.self.submittedAt = today();
	}

	// Result (employee)
	acceptResult() {
		if (this.myAppraisal.resultStatus === 'pending') this.myAppraisal.resultStatus = 'accepted';
	}

	// Supervisor actions (Team Appraisals); only for direct reports of the current user
	isMyReport(empId: string): boolean {
		return this.employee(empId)?.supervisorId === this.currentUserId;
	}

	private editableSupervisor(empId: string): EmployeeAppraisal | undefined {
		const a = this.appraisals[empId];
		if (!a || !this.isMyReport(empId) || this.cycle.stage !== 'supervisor-rating' || a.supervisor.submitted) return;
		return a;
	}

	setSupervisorRating(empId: string, topicId: string, value: number | undefined) {
		const a = this.editableSupervisor(empId);
		if (!a) return;
		if (value == null) delete a.supervisor.ratings[topicId];
		else a.supervisor.ratings[topicId] = value;
	}

	setSupervisorComment(empId: string, topicId: string, text: string) {
		const a = this.editableSupervisor(empId);
		if (a) a.supervisor.comments[topicId] = text;
	}

	setSupervisorRemark(empId: string, text: string) {
		const a = this.editableSupervisor(empId);
		if (a) a.supervisor.remark = text;
	}

	submitSupervisor(empId: string) {
		const a = this.editableSupervisor(empId);
		if (!a) return;
		a.supervisor.submitted = true;
		a.supervisor.submittedAt = today();
	}

	resolveDispute(empId: string, decisions: DisputeDecision[]) {
		const a = this.appraisals[empId];
		if (!a?.dispute || a.dispute.status !== 'open' || !this.isMyReport(empId) || this.cycle.stage !== 'dispute-window') return;
		a.dispute.previousFinal = finalScore(a, this.cycle.weights).final;
		for (const d of decisions) {
			d.previousRating = a.supervisor.ratings[d.topicId];
			if (d.action === 'update' && d.newRating != null) a.supervisor.ratings[d.topicId] = d.newRating;
		}
		a.dispute.decisions = decisions;
		a.dispute.status = 'resolved';
		a.dispute.resolvedAt = today();
	}

	// HR actions (Appraisal Admin)
	private requestOf(empId: string, topicId: string) {
		return this.appraisals[empId]?.topicReview.requests.find((r) => r.topicId === topicId && r.status === 'pending');
	}

	private settleReview(empId: string) {
		const review = this.appraisals[empId].topicReview;
		if (!review.requests.some((r) => r.status === 'pending')) {
			for (const id of Object.keys(review.decisions)) review.decisions[id] = 'ok';
			review.status = 'confirmed';
		}
	}

	/** Approve as requested (suggested wording replaces the description) or with HR's edit */
	approveTopicRequest(empId: string, topicId: string, edit?: { title: string; description: string }) {
		if (!this.isHr) return;
		const req = this.requestOf(empId, topicId);
		const topic = this.appraisals[empId]?.topics.find((t) => t.id === topicId);
		if (!req || !topic) return;
		if (edit) {
			topic.title = edit.title;
			topic.description = edit.description;
		} else if (req.suggestion) {
			topic.description = req.suggestion;
		}
		req.status = 'approved';
		if (edit) req.note = 'Edited by HR';
		this.settleReview(empId);
	}

	rejectTopicRequest(empId: string, topicId: string, note: string) {
		if (!this.isHr || !note.trim()) return;
		const req = this.requestOf(empId, topicId);
		if (!req) return;
		req.status = 'rejected';
		req.note = note.trim();
		this.settleReview(empId);
	}

	/** Corp score editable until results are published */
	setCorpPercent(empId: string, pct: number | undefined) {
		if (!this.isHr || this.isAtOrAfter('result-published') || !this.appraisals[empId]) return;
		this.appraisals[empId].corpPercent = pct;
	}

	// Topic setup (HR, Setup stage only)
	private get canSetup() {
		return this.isHr && this.cycle.stage === 'setup';
	}

	private applyTemplate(a: EmployeeAppraisal, tpl: TopicTemplate) {
		a.topics = cloneTopics(tpl.topics);
		a.templateId = tpl.id;
		a.customised = false;
		a.topicReview = emptyReview(a.topics);
	}

	/** Employees using a template (non-customised ones get template edits) */
	templateUsage(tplId: string) {
		const list = Object.values(this.appraisals).filter((a) => a.templateId === tplId);
		return { total: list.length, synced: list.filter((a) => !a.customised).length };
	}

	/** Create or update a template; returns false when invalid or not allowed */
	saveTemplate(tpl: TopicTemplate): boolean {
		if (!this.canSetup || !tpl.name.trim() || !topicsValid(tpl.topics)) return false;
		const clean: TopicTemplate = { id: tpl.id, name: tpl.name.trim(), topics: cloneTopics(tpl.topics) };
		const i = this.templates.findIndex((t) => t.id === clean.id);
		if (i >= 0) this.templates[i] = clean;
		else this.templates.push(clean);
		for (const a of Object.values(this.appraisals)) {
			if (a.templateId === clean.id && !a.customised) this.applyTemplate(a, clean);
		}
		return true;
	}

	/** Templates in use can't be deleted */
	deleteTemplate(tplId: string): boolean {
		if (!this.canSetup || this.templateUsage(tplId).total > 0) return false;
		this.templates = this.templates.filter((t) => t.id !== tplId);
		return true;
	}

	assignTemplate(empId: string, tplId: string) {
		const a = this.appraisals[empId];
		const tpl = this.templates.find((t) => t.id === tplId);
		if (this.canSetup && a && tpl) this.applyTemplate(a, tpl);
	}

	/** Assign a template to every employee in the cycle matching a designation or department; returns the count */
	bulkAssign(tplId: string, field: 'designation' | 'department', value: string): number {
		const tpl = this.templates.find((t) => t.id === tplId);
		if (!this.canSetup || !tpl) return 0;
		let n = 0;
		for (const a of Object.values(this.appraisals)) {
			if (this.employee(a.employeeId)?.[field] === value) {
				this.applyTemplate(a, tpl);
				n++;
			}
		}
		return n;
	}

	/** Individual adjustment: marks the employee as Customised */
	saveEmployeeTopics(empId: string, topics: Topic[]): boolean {
		const a = this.appraisals[empId];
		if (!this.canSetup || !a || !topicsValid(topics)) return false;
		a.topics = cloneTopics(topics);
		a.customised = true;
		a.topicReview = emptyReview(a.topics);
		return true;
	}

	/** Employees in the cycle without valid topics; Launch is blocked while any remain */
	launchBlockers = $derived(
		Object.values(this.appraisals)
			.filter((a) => !topicsValid(a.topics))
			.map((a) => a.employeeId)
	);

	nextStage = $derived(this.cycle.stages[this.stageIndex + 1]);

	advanceStage() {
		if (!this.isHr || !this.nextStage) return;
		// Launch needs valid topics for everyone
		if (this.cycle.stage === 'setup' && this.launchBlockers.length > 0) return;
		this.setStage(this.nextStage.id);
	}

	/** Cycle-wide progress for the HR dashboard, derived from live data */
	adminProgress = $derived.by(() => {
		const list = Object.values(this.appraisals);
		const total = list.length;
		const pendingRequests = list.flatMap((a) =>
			a.topicReview.requests.filter((r) => r.status === 'pending').map((r) => ({ empId: a.employeeId, request: r }))
		);

		// What each supervisor still owes, based on the current stage
		const bySupervisor = new Map<string, { empId: string; item: string }[]>();
		for (const a of list) {
			const sup = this.employee(a.employeeId)?.supervisorId;
			if (!sup) continue;
			let item: string | null = null;
			if (this.cycle.stage === 'self-rating' && !a.self.submitted) item = 'Self-rating not submitted';
			else if (this.cycle.stage === 'supervisor-rating' && !a.supervisor.submitted) item = 'Supervisor rating pending';
			else if (a.dispute?.status === 'open') item = 'Concern awaiting response';
			if (!item) continue;
			if (!bySupervisor.has(sup)) bySupervisor.set(sup, []);
			bySupervisor.get(sup)!.push({ empId: a.employeeId, item });
		}

		return {
			total,
			topicsConfirmed: list.filter((a) => a.topicReview.status === 'confirmed').length,
			selfSubmitted: list.filter((a) => a.self.submitted).length,
			supervisorSubmitted: list.filter((a) => a.supervisor.submitted).length,
			openConcerns: list.filter((a) => a.dispute?.status === 'open').length,
			pendingRequests,
			pendingBySupervisor: [...bySupervisor.entries()].map(([supervisorId, items]) => ({ supervisorId, items }))
		};
	});

	/** Whole days left in the current stage, or null once its end date has passed or is unparseable */
	daysLeft = $derived.by(() => {
		const m = /^(\d{2})-([A-Za-z]{3})-(\d{4})$/.exec(this.currentStage.end);
		if (!m) return null;
		const end = new Date(Number(m[3]), MONTHS.indexOf(m[2]), Number(m[1]));
		const now = new Date();
		const days = Math.ceil((end.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000);
		return days >= 0 ? days : null;
	});

	/** The single "what do I need to do now" message for My Appraisal, from stage + progress */
	myAction = $derived.by<MyAction>(() => {
		const a = this.myAppraisal;
		const stages = this.cycle.stages;
		const due = this.currentStage.end;
		const rated = a.topics.filter((t) => a.self.ratings[t.id] != null).length;

		switch (this.cycle.stage) {
			case 'setup':
				return { tone: 'waiting', title: 'Cycle is being set up', detail: `HR is preparing your topics. Topic Review opens on ${stages[1].start}.` };
			case 'topic-review':
				if (a.topicReview.status === 'pending')
					return { tone: 'action', title: 'Review your topics', detail: `Confirm your ${a.topics.length} topics or request changes.`, due, target: 'topics', cta: 'Review topics' };
				if (a.topicReview.status === 'submitted')
					return { tone: 'waiting', title: 'Change requests sent to HR', detail: 'HR will approve, edit or reject your requests. Topics lock when this stage ends.', target: 'topics', cta: 'View requests' };
				return { tone: 'done', title: 'Topics confirmed', detail: `Self-rating opens on ${stages[2].start}.` };
			case 'self-rating':
				if (!a.self.submitted)
					return { tone: 'action', title: 'Rate yourself', detail: `${rated} of ${a.topics.length} topics rated. Your draft is saved as you go.`, due, target: 'self', cta: rated > 0 ? 'Continue rating' : 'Start rating' };
				return { tone: 'done', title: 'Self-rating submitted', detail: 'Your supervisor will rate you next. No action needed.' };
			case 'supervisor-rating':
				return { tone: 'waiting', title: 'Your supervisor is rating you', detail: `Results are expected on ${stages[5].start}. No action needed.` };
			case 'calculation':
				return { tone: 'waiting', title: 'Scores are being calculated', detail: `Results will be published on ${stages[5].start}.` };
			case 'result-published':
				if (a.resultStatus === 'pending')
					return { tone: 'action', title: 'Your result is published', detail: `Review your score. You can raise a concern from ${stages[6].start}.`, target: 'result', cta: 'View result' };
				return { tone: 'done', title: 'Result accepted', detail: 'Thank you. Your result is final.', target: 'result', cta: 'View result' };
			case 'dispute-window':
				if (a.resultStatus === 'pending')
					return { tone: 'action', title: 'Accept your result or raise a concern', detail: 'You can raise one concern this cycle.', due, target: 'result', cta: 'Review result' };
				if (a.resultStatus === 'disputed')
					return { tone: 'waiting', title: 'Your concern is under review', detail: 'Your supervisor will respond before the window closes.', target: 'result', cta: 'View concern' };
				return { tone: 'done', title: 'Result accepted', detail: 'Thank you. Your result is final.', target: 'result', cta: 'View result' };
			default:
				return { tone: 'done', title: 'Cycle closed', detail: 'Your result is archived in Appraisal History.', target: 'result', cta: 'View result' };
		}
	});

	/** Direct reports waiting on me: a rating to give or a concern to resolve */
	teamWaiting = $derived(
		this.directReports
			.map((e) => ({ employee: e, status: teamStatus(this.appraisals[e.id], this.cycle.stage) }))
			.filter((r) => r.status.action === 'rate' || r.status.action === 'resolve')
	);

	/** One merged "needs attention" list for the HR dashboard */
	attentionItems = $derived.by(() => {
		const p = this.adminProgress;
		const items: {
			kind: 'setup' | 'request' | 'behind' | 'concern';
			key: string;
			label: string;
			detail: string;
			supervisorId?: string;
			empId?: string;
		}[] = [];
		if (this.cycle.stage === 'setup') {
			for (const id of this.launchBlockers) {
				items.push({ kind: 'setup', key: `setup-${id}`, label: `${this.employee(id)?.name}: no valid topics`, detail: 'Launch is blocked until topics total 100%', empId: id });
			}
		}
		for (const { empId, request } of p.pendingRequests) {
			const topic = this.appraisals[empId].topics.find((t) => t.id === request.topicId);
			items.push({ kind: 'request', key: `req-${empId}-${request.topicId}`, label: `${this.employee(empId)?.name}: topic change request`, detail: topic?.title ?? '', empId });
		}
		for (const g of p.pendingBySupervisor) {
			for (const it of g.items) {
				const concern = it.item === 'Concern awaiting response';
				items.push({
					kind: concern ? 'concern' : 'behind',
					key: `${concern ? 'con' : 'beh'}-${it.empId}`,
					label: `${this.employee(it.empId)?.name}: ${it.item.toLowerCase()}`,
					detail: `Supervisor: ${this.employee(g.supervisorId)?.name}`,
					supervisorId: g.supervisorId,
					empId: it.empId
				});
			}
		}
		return items;
	});

	/** Readiness checklist for a stage's completion action */
	stepReadiness = $derived.by(() => {
		const list = Object.values(this.appraisals);
		const total = list.length;
		type Item = { label: string; state: 'done' | 'partial' | 'blocked'; detail?: string };
		const count = (n: number, label: string, blockOnZero = false): Item => ({
			label: `${label} ${n}/${total}`,
			state: n === total ? 'done' : n === 0 && blockOnZero ? 'blocked' : 'partial'
		});
		const readiness: Partial<Record<StageId, Item[]>> = {
			setup: [
				{ label: `Templates ${this.templates.length}`, state: this.templates.length > 0 ? 'done' : 'blocked' },
				{
					label: `Topics assigned ${total - this.launchBlockers.length}/${total}`,
					state: this.launchBlockers.length === 0 ? 'done' : 'blocked',
					detail: this.launchBlockers.length ? `Missing: ${this.launchBlockers.map((id) => this.employee(id)?.name).join(', ')}` : undefined
				}
			],
			'topic-review': [
				{
					label: `Topic requests pending ${this.adminProgress.pendingRequests.length}`,
					state: this.adminProgress.pendingRequests.length === 0 ? 'done' : 'partial'
				},
				count(this.adminProgress.topicsConfirmed, 'Topics confirmed')
			],
			'self-rating': [count(this.adminProgress.selfSubmitted, 'Self-ratings in')],
			'supervisor-rating': [count(this.adminProgress.supervisorSubmitted, 'Supervisor ratings in')],
			calculation: [count(list.filter((a) => a.corpPercent != null).length, 'Corp scores entered')],
			'result-published': [{ label: `Accepted ${list.filter((a) => a.resultStatus === 'accepted').length}/${total}`, state: 'partial' }],
			'dispute-window': [
				{ label: `Open concerns ${this.adminProgress.openConcerns}`, state: this.adminProgress.openConcerns === 0 ? 'done' : 'partial' }
			]
		};
		return readiness;
	});

	/** Final score and grade per employee; unrated employees (no supervisor rating) are excluded */
	results = $derived(
		Object.values(this.appraisals).map((a) => {
			const score = finalScore(a, this.cycle.weights);
			return { empId: a.employeeId, rated: a.supervisor.submitted, score, grade: gradeFor(score.final, this.cycle.gradeScale) };
		})
	);

	gradeDistribution = $derived(
		this.cycle.gradeScale.map((g) => ({
			grade: g.grade,
			label: g.label,
			count: this.results.filter((r) => r.rated && r.grade.grade === g.grade).length
		}))
	);

	raiseDispute(topicIds: string[], reason: string) {
		const a = this.myAppraisal;
		if (a.dispute || a.resultStatus !== 'pending' || this.cycle.stage !== 'dispute-window') return;
		a.dispute = { topicIds, reason, status: 'open', raisedAt: today() };
		a.resultStatus = 'disputed';
	}
}

export const appraisalStore = new AppraisalStore();
