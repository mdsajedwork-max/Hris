// Who can add, delete and invite training recordings (ld-training-recordings). Pure: no stores, so the store can call it.
import { joinState } from '../progress/learner';
import type { IltTraining, Session } from '../training/types';
import type { LdRole } from '../role.svelte';

/** Session key a recording points at: its date and start */
export const sessionKeyOf = (s: Pick<Session, 'date' | 'start'>) => `${s.date} ${s.start}`;

/** A session is over once its join window has closed (same clock as Join) */
export const sessionEnded = (s: Session, hours: number, now: Date) => !!s.date && joinState(s, hours, now) === 'ended';

/** Trainer and admin may add, for the training's internal trainer and L&D Admin */
export function canAddRecording(role: LdRole, personId: string, t: Pick<IltTraining, 'trainer'>): boolean {
	if (role === 'admin' || role === 'superadmin') return true;
	return role === 'trainer' && t.trainer?.source === 'internal' && t.trainer.id === personId;
}

/** Only the L&D Admin removes a recording link */
export const canDeleteRecording = (role: LdRole) => role === 'admin' || role === 'superadmin';

/** Only the L&D Admin invites people to a recording */
export const canInviteRecording = (role: LdRole) => role === 'admin' || role === 'superadmin';
