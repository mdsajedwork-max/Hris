// Assignment submissions (ld-lesson-types-followups), kept in local storage. Each one mirrors its state into the
// learner's progress check (`progressStore.setAssignment`), which is what unlocks Next and counts toward completion.
import { nowIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { progressStore } from '../progress/store.svelte';

export interface SubmittedFile {
	fileId: string;
	name: string;
	size: number;
	type: string;
}

export type SubmissionStatus = 'submitted' | 'passed' | 'failed' | 'returned';
export const SUBMISSION_LABEL: Record<SubmissionStatus, string> = { submitted: 'Waiting for grading', passed: 'Passed', failed: 'Failed', returned: 'Returned' };

export interface Submission {
	id: string;
	trainingId: string;
	/** The progress check key: the lesson id, or `<lesson id>:f` for a follow-up */
	key: string;
	employeeId: string;
	text: string;
	files: SubmittedFile[];
	at: string;
	status: SubmissionStatus;
	marks?: number;
	feedback?: string;
	gradedBy?: string;
	gradedAt?: string;
	/** The learner opened the result (clears the Dashboard notice) */
	seen?: boolean;
}

const KEY = 'ld-assignments-v2';

/** Sample answers on Excel Essentials' assignment (t-2, after lesson 2) so Submissions has something to show */
function sample(): Submission[] {
	const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
	const row = (i: number, employeeId: string, ago: number, text: string, g?: [SubmissionStatus, number | undefined, string]): Submission => ({
		id: `sample-sub-${i}`,
		trainingId: 't-2',
		key: 'xl-l12:f',
		employeeId,
		text,
		files: [],
		at: day(ago),
		status: g?.[0] ?? 'submitted',
		...(g ? { marks: g[1], feedback: g[2], gradedBy: 'L&D Admin', gradedAt: day(ago - 1), seen: true } : {})
	});
	return [
		row(1, 'E1005', 9, 'Sorted by invoice number, used Remove Duplicates on that column: 37 rows removed. Totals checked against the bank statement.', ['passed', 9, 'Very clear, and good that you checked the totals.']),
		row(2, 'E1008', 8, 'Removed duplicates on all columns.', ['failed', 3, 'Removing on all columns misses near-duplicates. Use the invoice number as the key.']),
		row(3, 'E1012', 6, 'I highlighted duplicates with conditional formatting and deleted them one by one.', ['returned', undefined, 'Works, but explain how many you removed and how you checked nothing valid was lost.']),
		row(4, 'E1015', 5, 'Used Remove Duplicates on invoice number + date; 41 rows gone, sum of amounts matches the ledger total.', ['passed', 8, 'Good key choice. Mention the before/after row count next time.']),
		row(5, 'E1019', 4, 'COUNTIF helper column to flag repeats, filtered >1, deleted the extras. 40 removed.', ['passed', 10, 'Excellent: careful and repeatable.']),
		row(6, 'E1021', 2, 'Remove Duplicates on the invoice-number column. 42 rows removed, totals re-checked.'),
		row(7, 'E1024', 1, 'Made a pivot table to find repeated invoices, then removed them. Attached my notes in the text: 39 duplicates.')
	];
}

class AssignmentStore {
	items = $state<Submission[]>([]);
	private loaded = false;

	private save() {
		writeJson(KEY, $state.snapshot(this.items));
	}

	ensure() {
		if (this.loaded) return;
		const d = readJson<Submission[]>(KEY);
		this.items = Array.isArray(d) ? d : sample();
		if (!Array.isArray(d)) this.save();
		this.loaded = true;
	}

	/** The person's latest submission for a check */
	latest(trainingId: string, key: string, employeeId: string) {
		return this.items.filter((s) => s.trainingId === trainingId && s.key === key && s.employeeId === employeeId).sort((a, b) => b.at.localeCompare(a.at))[0];
	}

	/** Hands in (or replaces a not-yet-graded) answer */
	submit(trainingId: string, key: string, employeeId: string, text: string, files: SubmittedFile[]) {
		this.ensure();
		const was = this.latest(trainingId, key, employeeId);
		const sub: Submission = { id: was?.status === 'submitted' ? was.id : crypto.randomUUID(), trainingId, key, employeeId, text: text.trim(), files, at: nowIso(), status: 'submitted' };
		this.items = [...this.items.filter((s) => s.id !== sub.id), sub];
		this.save();
		progressStore.setAssignment(trainingId, employeeId, key);
	}

	/** Pass, Fail, or Return for resubmission, with marks and feedback */
	grade(id: string, status: Exclude<SubmissionStatus, 'submitted'>, marks: number | undefined, feedback: string, by: string) {
		this.ensure();
		const s = this.items.find((x) => x.id === id);
		if (!s) return;
		Object.assign(s, { status, marks, feedback: feedback.trim(), gradedBy: by, gradedAt: nowIso(), seen: false });
		this.save();
		progressStore.setAssignment(s.trainingId, s.employeeId, s.key, status);
	}

	/** Testing aid: drop the person's submissions */
	clearPerson(employeeId: string) {
		this.ensure();
		this.items = this.items.filter((s) => s.employeeId !== employeeId);
		this.save();
	}

	/** Demo states (ld-map-demo-states): writes a submission as given, replacing the person's earlier ones for that check */
	put(sub: Submission) {
		this.ensure();
		this.items = [...this.items.filter((x) => !(x.trainingId === sub.trainingId && x.key === sub.key && x.employeeId === sub.employeeId)), sub];
		this.save();
	}

	markSeen(id: string) {
		const s = this.items.find((x) => x.id === id);
		if (s && !s.seen) {
			s.seen = true;
			this.save();
		}
	}
}

export const assignmentStore = new AssignmentStore();
