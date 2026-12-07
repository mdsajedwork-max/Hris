// Live-training attendance (FDD-02 FR-6.3): one mark per participant per session.

export type Mark = 'present' | 'late' | 'absent';

/** Marks of one live training, keyed by session index (as a string) then employee ID. Exists once anything is marked. */
export interface AttendanceSheet {
	trainingId: string;
	marks: Record<string, Record<string, Mark>>;
	/** Assessed trainings: Pass or Fail per employee ID, entered by HR (ld-tna-delivery) */
	results?: Record<string, 'pass' | 'fail'>;
}

export const MARK_LABEL: Record<Mark, string> = { present: 'Present', late: 'Late', absent: 'Absent' };
export const MARK_LETTER: Record<Mark, string> = { present: 'P', late: 'L', absent: 'A' };

/** Present and Late count as attended */
export const counts = (m?: Mark) => m === 'present' || m === 'late';
