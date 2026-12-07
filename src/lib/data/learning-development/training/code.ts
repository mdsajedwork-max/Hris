import type { Training, TrainingKind } from './types';

const PREFIX: Record<TrainingKind, string> = { elearning: 'CRS', ilt: 'ILT' };

/** Next free code for the kind and year: CRS-yyyy-nnn / ILT-yyyy-nnn */
export function nextCode(kind: TrainingKind, trainings: Pick<Training, 'code'>[], year = new Date().getFullYear()): string {
	const head = `${PREFIX[kind]}-${year}-`;
	const max = trainings.reduce((m, t) => (t.code.startsWith(head) ? Math.max(m, Number(t.code.slice(head.length)) || 0) : m), 0);
	return head + String(max + 1).padStart(3, '0');
}

export const codeTaken = (code: string, trainings: Pick<Training, 'id' | 'code'>[], exceptId?: string) =>
	trainings.some((t) => t.id !== exceptId && t.code.trim().toLowerCase() === code.trim().toLowerCase());
