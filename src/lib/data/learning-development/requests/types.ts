// What employees send to L&D: inbox items (RSVPs, enrollment and extension requests; FR-3.3 to FR-3.5).
// Learners send them from the Learn panel; sample ones are simulated in the same shape.

export type ItemKind = 'rsvp' | 'enrol' | 'extend-batch' | 'extend-assessment';

export interface Decision {
	outcome: 'approved' | 'rejected' | 'moved' | 'kept' | 'answered';
	by: string;
	at: string;
	note?: string;
}

export interface InboxItem {
	id: string;
	kind: ItemKind;
	employeeId: string;
	trainingId: string;
	at: string;
	/** RSVP to a live training invitation */
	rsvp?: { answer: 'accept' | 'decline' | 'propose'; date?: string; session?: number };
	/** Extension: the later date asked for */
	requestedDate?: string;
	/** Assessment extension asked from the Learn panel: one more final-test attempt, no date */
	extraAttempt?: true;
	reason?: string;
	decision?: Decision;
}

export const KIND_LABEL: Record<ItemKind, string> = {
	rsvp: 'RSVP',
	enrol: 'Enrollment request',
	'extend-batch': 'Extension · finish date',
	'extend-assessment': 'Extension · assessment'
};

export const OUTCOME_LABEL: Record<Decision['outcome'], string> = {
	approved: 'Approved',
	rejected: 'Rejected',
	moved: 'Session moved',
	kept: 'Date kept',
	answered: 'Answered'
};

export const RSVP_LABEL = { accept: 'Accepted', decline: 'Declined', propose: 'Proposed a new time' } as const;

/** A request still waiting on L&D, of this kind, from this person, on this training: the Learn panel allows one at a time */
export const findPending = (items: InboxItem[], kind: ItemKind, trainingId: string, employeeId: string, extraAttempt = false) =>
	items.find((i) => i.kind === kind && i.trainingId === trainingId && i.employeeId === employeeId && !i.decision && !!i.extraAttempt === extraAttempt);
