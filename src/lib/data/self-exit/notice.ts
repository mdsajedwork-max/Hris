// Notice period maths (FR-NTC-01 to FR-NTC-04). Pure functions over ISO dates.
import { addCalendarDays, diffDays, isOffDay, previousWorkingDay } from '../offboardingDates';
import { NOTICE_RULES } from './config';
import type { JobType, NoticeStatus } from './types';

export function noticeRule(jobType: JobType) {
	return NOTICE_RULES[jobType];
}

/** The last day that gives full notice, or undefined when the job type has no rule */
export function fullNoticeDate(submission: string, jobType: JobType): string | undefined {
	const rule = noticeRule(jobType);
	return rule ? addCalendarDays(submission, rule.days) : undefined;
}

/** Required, served and shortfall days for a requested last working day (FR-NTC-02) */
export function noticeStatus(submission: string, lastDay: string, jobType: JobType): NoticeStatus {
	const rule = noticeRule(jobType);
	const served = Math.max(diffDays(submission, lastDay), 0);
	if (!rule) return { hasRule: false, required: 0, served, shortfall: 0, pending: true };
	return { hasRule: true, required: rule.days, served, shortfall: Math.max(rule.days - served, 0), pending: rule.pending };
}

/** When the last day is a weekend or holiday the employee must attend the previous working day (FR-NTC-03) */
export function attendanceNote(lastDay: string): { attendOn: string } | null {
	return isOffDay(lastDay) ? { attendOn: previousWorkingDay(lastDay) } : null;
}
