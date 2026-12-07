// Learning & Development sub-menu, in three role panels (design D1, D2).
import type { Component } from 'svelte';
import {
	UserSearch,
	Award,
	BadgeCheck,
	BarChart3,
	BookOpen,
	UsersRound,
	CalendarRange,
	ClipboardPen,
	CalendarClock,
	CalendarDays,
	ClipboardList,
	ClipboardCheck,
	FileQuestion,
	Gift,
	LayoutDashboard,
	Library,
	Mail,
	PlayCircle,
	Presentation,
	Send,
	Users
} from '@lucide/svelte';
import { isAdmin, ldRole, type LdRole } from './role.svelte';
import { cycleStore } from './tna/cycles.svelte';

export type LdPanel = 'learn' | 'teach' | 'manage';

export interface LdMenuItem {
	/** Path under /learning-development */
	slug: string;
	label: string;
	panel: LdPanel;
	icon: Component;
	/** Shown only when this holds (Team MDPs: supervisors) */
	show?: () => boolean;
}

export const LD_PANELS: { id: LdPanel; label: string; roles: LdRole[] }[] = [
	{ id: 'learn', label: 'Learn', roles: ['employee', 'trainer', 'admin', 'superadmin'] },
	{ id: 'teach', label: 'Teach', roles: ['trainer', 'superadmin'] },
	{ id: 'manage', label: 'Manage', roles: ['admin', 'superadmin'] }
];

/** Who may open a panel's pages. Wider than the menu: admins can check Teach, trainers keep the Manage pages they had. */
export const PANEL_ACCESS: Record<LdPanel, LdRole[]> = {
	learn: ['employee', 'trainer', 'admin', 'superadmin'],
	teach: ['trainer', 'admin', 'superadmin'],
	manage: ['admin', 'superadmin', 'trainer']
};

export const ldMenu: LdMenuItem[] = [
	{ slug: 'learn', label: 'Dashboard', panel: 'learn', icon: LayoutDashboard },
	{ slug: 'learn/mdp', label: 'MDP', panel: 'learn', icon: ClipboardPen },
	{ slug: 'learn/courses', label: 'Courses & Trainings', panel: 'learn', icon: BookOpen },
	{ slug: 'learn/achievements', label: 'Achievements', panel: 'learn', icon: Award },

	{ slug: 'teach', label: 'My Teaching', panel: 'teach', icon: Presentation },
	{ slug: 'teach/analytics', label: 'Teaching Analytics', panel: 'teach', icon: BarChart3 },
	{ slug: 'teach/submissions', label: 'Submissions', panel: 'teach', icon: ClipboardCheck },

	{ slug: 'overview', label: 'Overview', panel: 'manage', icon: LayoutDashboard },
	{ slug: 'create-plan-training', label: 'Manage Courses & Trainings', panel: 'manage', icon: ClipboardList },
	{ slug: 'enrollment', label: 'Enrollment', panel: 'manage', icon: Mail },
	{ slug: 'certificates', label: 'Certificates', panel: 'manage', icon: BadgeCheck },
	{ slug: 'knowledge-library', label: 'Library', panel: 'manage', icon: Library },
	{ slug: 'tna', label: 'Training Needs Analysis', panel: 'manage', icon: CalendarRange },
	{ slug: 'people', label: 'Learners', panel: 'manage', icon: UserSearch },
	{ slug: 'engagement', label: 'Engagement', panel: 'manage', icon: Gift }
];

/** The panel a path under /learning-development belongs to */
export function panelOf(path: string): LdPanel {
	const rest = path.replace(/^\/learning-development\/?/, '');
	// Printing a certificate is how a learner downloads their own (the page checks whose it is)
	if (rest === 'learn' || rest.startsWith('learn/') || rest === 'certificates/print') return 'learn';
	if (rest === 'teach' || rest.startsWith('teach/')) return 'teach';
	return 'manage';
}

/** Manage pages trainers may not open: learner profiles (ld-admin-people-profiles) and Training Needs Analysis (ld-tna-one-page);
 * `tna` also covers the old tna-cycles address, and `needs` the old Training Needs one, so a redirect still lands on the access message */
const ADMIN_ONLY = ['people', 'tna', 'needs'];

export const canOpen = (role: LdRole, path: string) =>
	PANEL_ACCESS[panelOf(path)].includes(role) && (isAdmin(role) || !ADMIN_ONLY.some((p) => path.replace(/^\/learning-development\/?/, '').startsWith(p)));
