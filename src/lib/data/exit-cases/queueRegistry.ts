// "What is waiting on this role", one builder per role. The sidebar badge, the amber panel and the card marks
// all read it, so they cannot disagree. Roles without a builder yet have an empty queue.
import type { ExitRequest } from '../self-exit/types';
import { approvalQueue } from './approvalQueue';
import { departmentQueue } from './departmentQueue';
import { hrActions } from './hrQueue';
import type { Role } from './roles';
import { actionsFor, type ActionItem } from './selectors';

export type QueueBuilder = (cases: ExitRequest[]) => ActionItem[];

const builders: Partial<Record<Role, QueueBuilder>> = {
	supervisor: (cases) => actionsFor('supervisor', cases),
	hr: hrActions,
	it: (cases) => departmentQueue('it', cases),
	accounts: (cases) => departmentQueue('accounts', cases),
	rsm: (cases) => departmentQueue('rsm', cases),
	salesAdmin: (cases) => departmentQueue('salesAdmin', cases),
	admin: (cases) => departmentQueue('admin', cases),
	store: (cases) => departmentQueue('store', cases),
	canteen: (cases) => departmentQueue('canteen', cases),
	aefps: (cases) => departmentQueue('aefps', cases),
	legal: (cases) => departmentQueue('legal', cases),
	iac: (cases) => approvalQueue('iac', cases),
	headIac: (cases) => approvalQueue('headIac', cases),
	cfo: (cases) => approvalQueue('cfo', cases),
	gcpo: (cases) => approvalQueue('gcpo', cases)
};

/** Later desks register their role's queue here */
export function registerQueue(role: Role, build: QueueBuilder) {
	builders[role] = build;
}

export function actionsForRole(role: Role, cases: ExitRequest[]): ActionItem[] {
	return builders[role]?.(cases) ?? [];
}

/** Badge for a desk that several roles share: the acting role's own count when it uses the desk, otherwise all of them */
export function deskBadge(deskRoles: Role[], acting: Role, cases: ExitRequest[]): number {
	return deskRoles.includes(acting) ? actionsForRole(acting, cases).length : deskRoles.reduce((n, r) => n + actionsForRole(r, cases).length, 0);
}

/** The Super Admin's starting lane on a shared desk: the one with the most waiting, ties to the first (offboarding-superadmin-view) */
export function busiestLane(lanes: Role[], cases: ExitRequest[]): Role {
	return lanes.reduce((best, r) => (actionsForRole(r, cases).length > actionsForRole(best, cases).length ? r : best));
}
