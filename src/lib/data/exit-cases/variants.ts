// Exit-type variants in one place (FRD 4.2, 6.7): who starts the case, what is skipped or waived, which fields it needs.
import type { ExitType } from '../self-exit/types';

/** Exit types HR starts; for these, employee steps 1 to 3 do not happen (FRD 4.2) */
export const HR_INITIATED: ExitType[] = ['Death', 'Dismissal', 'Discharge', 'Termination', 'Retirement'];

export const isHrInitiated = (t: ExitType) => HR_INITIATED.includes(t);

/** Employee signature, handover and exit interview are waived only for death (FRD 4.2) */
export const waivesEmployeeSteps = (t: ExitType) => t === 'Death';

export interface StartField {
	id: 'date' | 'nominee' | 'orderRef';
	label: string;
	required: boolean;
	type: 'date' | 'text';
	help?: string;
}

/** The extra fields HR fills to start each type of case */
export const START_FIELDS: Record<string, StartField[]> = {
	Death: [
		{ id: 'date', label: 'Date of death', required: true, type: 'date' },
		{ id: 'nominee', label: 'Nominee or legal heir', required: true, type: 'text', help: 'Payment goes to the nominee.' }
	],
	Dismissal: [
		{ id: 'orderRef', label: 'Management order reference', required: true, type: 'text' },
		{ id: 'date', label: 'Last working day', required: true, type: 'date' }
	],
	Discharge: [
		{ id: 'orderRef', label: 'Management order reference', required: true, type: 'text' },
		{ id: 'date', label: 'Last working day', required: true, type: 'date' }
	],
	Termination: [
		{ id: 'orderRef', label: 'Management order reference', required: true, type: 'text' },
		{ id: 'date', label: 'Last working day', required: true, type: 'date' }
	],
	Retirement: [{ id: 'date', label: 'Retirement date', required: true, type: 'date', help: 'Raised from the retirement age rule and date of birth.' }]
};

export const START_TYPES = HR_INITIATED.map((t) => ({ value: t, label: t }));
