export interface DashboardStat {
	id: string;
	title: string;
	value: string | number;
	subtext?: string;
	iconType: 'user-check' | 'coffee' | 'home' | 'clock';
	badgeBg: string; // Tailwind class or hex
}

export type AttendanceStatus =
	| 'present'
	| 'late'
	| 'absent'
	| 'leave'
	| 'movement'
	| 'weekend'
	| 'holiday'
	| 'no_data';

export interface AttendanceDay {
	dayOfWeek: string;
	dayNumber: number;
	month: string;
	year: number;
	status: AttendanceStatus;
	isToday?: boolean;
}

export interface LeaveBalanceCategory {
	name: string;
	taken: number;
	total: number;
	remaining: number;
	color: 'emerald' | 'rose' | 'slate';
}

export interface HolidayItem {
	name: string;
	date: string;
	type: string;
}

export interface DashboardData {
	employeeName: string;
	overviewDateRange: string;
	stats: DashboardStat[];
	attendanceMatrix: AttendanceDay[];
	leaveBalances: LeaveBalanceCategory[];
	holidays: HolidayItem[];
	pendingRequestsCount: number;
}

export const statusColorMap: Record<AttendanceStatus, { bg: string; text: string; label: string }> = {
	present: { bg: 'bg-[#10b981]', text: 'text-white', label: 'Present' },
	late: { bg: 'bg-[#f59e0b]', text: 'text-white', label: 'Late' },
	absent: { bg: 'bg-[#ef4444]', text: 'text-white', label: 'Absent' },
	leave: { bg: 'bg-[#3b82f6]', text: 'text-white', label: 'Leave' },
	movement: { bg: 'bg-[#8b5cf6]', text: 'text-white', label: 'Movement' },
	weekend: { bg: 'bg-[#64748b]', text: 'text-white', label: 'Weekend' },
	holiday: { bg: 'bg-[#14b8a6]', text: 'text-white', label: 'Holiday' },
	no_data: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-500 dark:text-slate-400', label: 'No Data' }
};

export const dashboardData: DashboardData = {
	employeeName: 'Md Sajed',
	overviewDateRange: 'Aug 26 - Sep 25, 2026',
	stats: [
		{
			id: 'work-days',
			title: 'WORK DAYS',
			value: 15,
			iconType: 'user-check',
			badgeBg: 'bg-[#16a34a]'
		},
		{
			id: 'meals',
			title: 'MEALS THIS MONTH',
			value: 21,
			iconType: 'coffee',
			badgeBg: 'bg-[#2563eb]'
		},
		{
			id: 'leave-balance',
			title: 'LEAVE BALANCE',
			value: 24,
			subtext: 'days available',
			iconType: 'home',
			badgeBg: 'bg-[#9333ea]'
		},
		{
			id: 'pending-requests',
			title: 'PENDING REQUESTS',
			value: 0,
			subtext: 'awaiting approval',
			iconType: 'clock',
			badgeBg: 'bg-[#f59e0b]'
		}
	],
	attendanceMatrix: [
		// Week 1 (Wed 26 -> Tue 1)
		{ dayOfWeek: 'Wed', dayNumber: 26, month: 'Aug', year: 2026, status: 'late' },
		{ dayOfWeek: 'Thu', dayNumber: 27, month: 'Aug', year: 2026, status: 'present' },
		{ dayOfWeek: 'Fri', dayNumber: 28, month: 'Aug', year: 2026, status: 'weekend' },
		{ dayOfWeek: 'Sat', dayNumber: 29, month: 'Aug', year: 2026, status: 'weekend' },
		{ dayOfWeek: 'Sun', dayNumber: 30, month: 'Aug', year: 2026, status: 'late' },
		{ dayOfWeek: 'Mon', dayNumber: 31, month: 'Aug', year: 2026, status: 'present' },
		{ dayOfWeek: 'Tue', dayNumber: 1, month: 'Sep', year: 2026, status: 'present' },

		// Week 2 (Wed 2 -> Tue 8)
		{ dayOfWeek: 'Wed', dayNumber: 2, month: 'Sep', year: 2026, status: 'present' },
		{ dayOfWeek: 'Thu', dayNumber: 3, month: 'Sep', year: 2026, status: 'present' },
		{ dayOfWeek: 'Fri', dayNumber: 4, month: 'Sep', year: 2026, status: 'weekend' },
		{ dayOfWeek: 'Sat', dayNumber: 5, month: 'Sep', year: 2026, status: 'weekend' },
		{ dayOfWeek: 'Sun', dayNumber: 6, month: 'Sep', year: 2026, status: 'late' },
		{ dayOfWeek: 'Mon', dayNumber: 7, month: 'Sep', year: 2026, status: 'absent' },
		{ dayOfWeek: 'Tue', dayNumber: 8, month: 'Sep', year: 2026, status: 'present' },

		// Week 3 (Wed 9 -> Tue 15)
		{ dayOfWeek: 'Wed', dayNumber: 9, month: 'Sep', year: 2026, status: 'present' },
		{ dayOfWeek: 'Thu', dayNumber: 10, month: 'Sep', year: 2026, status: 'present' },
		{ dayOfWeek: 'Fri', dayNumber: 11, month: 'Sep', year: 2026, status: 'weekend' },
		{ dayOfWeek: 'Sat', dayNumber: 12, month: 'Sep', year: 2026, status: 'weekend' },
		{ dayOfWeek: 'Sun', dayNumber: 13, month: 'Sep', year: 2026, status: 'late' },
		{ dayOfWeek: 'Mon', dayNumber: 14, month: 'Sep', year: 2026, status: 'present' },
		{ dayOfWeek: 'Tue', dayNumber: 15, month: 'Sep', year: 2026, status: 'present' },

		// Week 4 (Wed 16 -> Tue 22)
		{ dayOfWeek: 'Wed', dayNumber: 16, month: 'Sep', year: 2026, status: 'absent' },
		{ dayOfWeek: 'Thu', dayNumber: 17, month: 'Sep', year: 2026, status: 'present', isToday: true },
		{ dayOfWeek: 'Fri', dayNumber: 18, month: 'Sep', year: 2026, status: 'no_data' },
		{ dayOfWeek: 'Sat', dayNumber: 19, month: 'Sep', year: 2026, status: 'no_data' },
		{ dayOfWeek: 'Sun', dayNumber: 20, month: 'Sep', year: 2026, status: 'no_data' },
		{ dayOfWeek: 'Mon', dayNumber: 21, month: 'Sep', year: 2026, status: 'no_data' },
		{ dayOfWeek: 'Tue', dayNumber: 22, month: 'Sep', year: 2026, status: 'no_data' },

		// Week 5 (Wed 23 -> Fri 25)
		{ dayOfWeek: 'Wed', dayNumber: 23, month: 'Sep', year: 2026, status: 'no_data' },
		{ dayOfWeek: 'Thu', dayNumber: 24, month: 'Sep', year: 2026, status: 'no_data' },
		{ dayOfWeek: 'Fri', dayNumber: 25, month: 'Sep', year: 2026, status: 'no_data' }
	],
	leaveBalances: [
		{
			name: 'Casual Leave',
			taken: 7,
			total: 9,
			remaining: 2,
			color: 'emerald'
		},
		{
			name: 'Medical Leave',
			taken: 12,
			total: 14,
			remaining: 2,
			color: 'rose'
		},
		{
			name: 'Bereavement/Paternity Leave',
			taken: 0,
			total: 0,
			remaining: 0,
			color: 'slate'
		},
		{
			name: 'LWP',
			taken: 0,
			total: 20,
			remaining: 20,
			color: 'slate'
		}
	],
	holidays: [
		{
			name: 'July Uprising Day',
			date: '05-Aug-2026',
			type: 'National Holiday'
		}
	],
	pendingRequestsCount: 0
};
