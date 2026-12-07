// HR creates the resignation for an employee (FRD step 1 on their behalf). The case starts past Routing,
// at HR acceptance, and the audit log says HR submitted it.
import type { EmployeeProfile, FileMeta, Route } from '../self-exit/types';
import { createRequest, moveToStage } from '../self-exit/lifecycle/core';
import { registry } from './registry.svelte';
import { HR_NAME } from './roles';
import { isActive } from './selectors';

export interface OnBehalfInput {
	profile: EmployeeProfile;
	route: Route;
	lastDay: string;
	reason: string;
	letter: FileMeta | null;
	paperLetter: boolean;
}

/** Returns the new case id, or null when the employee already has an active case (one active case per employee) */
export function createExitOnBehalf(input: OnBehalfInput): string | null {
	if (registry.cases.some((c) => c.profile.fullName === input.profile.fullName && isActive(c))) return null;
	return registry.add((ctx) => {
		const letter = input.letter ?? { name: input.paperLetter ? 'Paper letter on file' : 'No letter attached', size: 0, type: 'text/plain' };
		const r = createRequest(
			{
				profile: input.profile,
				route: input.route,
				lastDay: input.lastDay,
				reason: input.reason,
				letter,
				form: {},
				ownerId: `case-${Math.random().toString(36).slice(2, 8)}`,
				createdBy: 'HR'
			},
			ctx
		);
		r.routing = { at: ctx.now, by: HR_NAME };
		moveToStage(r, 'acceptance', ctx);
		return r;
	});
}
