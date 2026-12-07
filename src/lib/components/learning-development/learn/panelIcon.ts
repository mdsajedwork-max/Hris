// Icons for L&D amber-panel rows, in the hugeicons set the offboarding panels use (ld-page-shell, design D2)
import {
	Alert02Icon,
	Award01Icon,
	BookOpen01Icon,
	Calendar03Icon,
	CheckmarkCircle02Icon,
	Clock01Icon,
	GiftIcon,
	Mail01Icon,
	Megaphone01Icon,
	PlayCircleIcon,
	StarIcon,
	Task01Icon
} from '@hugeicons/core-free-icons';
import type { ActionKind } from '$lib/data/learning-development/progress/learner';

export type PanelIcon = typeof Mail01Icon;

/** Action Center kinds */
export const ACTION_ICON: Record<ActionKind, PanelIcon> = {
	start: PlayCircleIcon,
	resume: PlayCircleIcon,
	pre: Task01Icon,
	quiz: Task01Icon,
	final: Task01Icon,
	feedback: StarIcon,
	session: Calendar03Icon
};

/** Everything else a panel lists */
export const ICON = {
	overdue: Clock01Icon,
	due: Clock01Icon,
	test: Task01Icon,
	session: Calendar03Icon,
	request: Mail01Icon,
	certificate: Award01Icon,
	gift: GiftIcon,
	notice: Megaphone01Icon,
	content: BookOpen01Icon,
	alert: Alert02Icon,
	done: CheckmarkCircle02Icon
} satisfies Record<string, PanelIcon>;
