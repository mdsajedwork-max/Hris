// The Exit Desk stage board: which tab a case belongs to, with search and filters.
import type { ExitRequest } from '../self-exit/types';
import { isActive, type ActionItem } from './selectors';

export interface BoardTab {
	id: string;
	label: string;
	test: (c: ExitRequest, actions: ActionItem[]) => boolean;
}

export const BOARD_TABS: BoardTab[] = [
	{ id: 'inbox', label: 'Inbox', test: (c, a) => isActive(c) && a.some((x) => x.caseId === c.ownerId) },
	{ id: 'accept', label: 'Accept', test: (c) => isActive(c) && c.stage === 2 && !c.accepted },
	{ id: 'exit', label: 'Exit tasks', test: (c) => isActive(c) && c.stage === 3 },
	{ id: 'topsheet', label: 'Top Sheet', test: (c) => isActive(c) && c.stage === 4 },
	{ id: 'returned', label: 'Returned', test: (c) => isActive(c) && c.approvals.some((a) => a.state === 'held') },
	{ id: 'close', label: 'Close', test: (c) => isActive(c) && c.stage === 6 }
];

export function filterBoard(cases: ExitRequest[], opts: { search: string; route: string; type: string }): ExitRequest[] {
	const q = opts.search.trim().toLowerCase();
	return cases.filter(
		(c) => (!q || c.profile.fullName.toLowerCase().includes(q) || c.reference.toLowerCase().includes(q)) && (!opts.route || c.route === opts.route) && (!opts.type || c.exitType === opts.type)
	);
}
