// What a supervisor can do to a case, as one-line wrappers over lifecycle actions (see lifecycle/routing.ts).
import { setClearanceResult, type ClearanceResult } from '../self-exit/lifecycle/exitTasks';
import { acknowledgeHandover, forwardToHr, startDeathCase, type DeathReport } from '../self-exit/lifecycle/routing';
import { registry } from './registry.svelte';
import { SUPERVISOR_NAME } from './roles';

export const forward = (caseId: string, note?: string) => registry.act(caseId, (r, c) => forwardToHr(r, SUPERVISOR_NAME, note, c));

export const acknowledge = (caseId: string) => registry.act(caseId, (r, c) => acknowledgeHandover(r, SUPERVISOR_NAME, c));

export const release = (caseId: string, clearanceId: string, result: ClearanceResult) =>
	registry.act(caseId, (r, c) => setClearanceResult(r, clearanceId, result, c));

/** Opens an HR-initiated death case and returns its id */
export const reportDeath = (report: Omit<DeathReport, 'reporter'>) => registry.add((ctx) => startDeathCase({ ...report, reporter: SUPERVISOR_NAME }, ctx));
