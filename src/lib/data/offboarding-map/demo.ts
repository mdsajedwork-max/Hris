// Demo states for the offboarding mind map (offboarding-mind-map): each names a role, a desk and a sample case (by
// person, see `sampleId`), so the screen opens on a case that is in that state. Opening one restores the sample cases
// first (`registry.refreshSamples`), so it looks the same every time. Applied by the offboarding layout from `?demo=<id>`.
import { registry } from '../exit-cases/registry.svelte';
import { roleContext } from '../exit-cases/role.svelte';
import type { Role } from '../exit-cases/roles';
import { sampleId } from '../exit-cases/seed';

export interface DemoState {
	role: Role;
	/** Route under /offboarding-management */
	desk: string;
	/** Tab or filter the desk opens on, where the case view depends on it */
	tab?: string;
	/** Person whose sample case opens */
	sample: string;
}

const TEAM = 'team-exits';
const HR = 'exit-desk';
const DEPT = 'department-desk';
const APPROVAL = 'approval-desk';

export const DEMO: Record<string, DemoState> = {
	// --- Supervisor: Team Exits ---
	'sup-forward': { role: 'supervisor', desk: TEAM, sample: 'Rakib Hasan' },
	'sup-forward-sales': { role: 'supervisor', desk: TEAM, sample: 'Mim Akter' },
	'sup-handover': { role: 'supervisor', desk: TEAM, sample: 'Samira Haque' },
	'sup-clearance': { role: 'supervisor', desk: TEAM, sample: 'Fahim Chowdhury' },
	'sup-rejected': { role: 'supervisor', desk: TEAM, sample: 'Lamia Parvin' },
	'sup-death': { role: 'supervisor', desk: TEAM, sample: 'Mahbub Alam' },

	// --- HR: Exit Desk ---
	'hr-accept': { role: 'hr', desk: HR, sample: 'Rezaul Karim' },
	'hr-hold': { role: 'hr', desk: HR, sample: 'Mousumi Das' },
	'hr-reject': { role: 'hr', desk: HR, sample: 'Alamgir Hossain' },
	'hr-correction': { role: 'hr', desk: HR, sample: 'Ritu Sarker' },
	'hr-interview': { role: 'hr', desk: HR, sample: 'Nabila Rahman' },
	'hr-withdrawal': { role: 'hr', desk: HR, sample: 'Shafiq Mahmud' },
	'hr-gate': { role: 'hr', desk: HR, sample: 'Fahim Chowdhury' },
	'hr-topsheet': { role: 'hr', desk: HR, sample: 'Kawser Ahmed' },
	'hr-recoverable': { role: 'hr', desk: HR, sample: 'Mizanur Rahman' },
	'hr-returned': { role: 'hr', desk: HR, sample: 'Sharmin Nahar' },
	'hr-file-rejected': { role: 'hr', desk: HR, sample: 'Sabbir Ahmed' },
	'hr-sign': { role: 'hr', desk: HR, sample: 'Tamanna Haque' },
	'hr-close': { role: 'hr', desk: HR, sample: 'Rehana Khatun' },
	'hr-certificate': { role: 'hr', desk: HR, sample: 'Jamal Uddin' },

	// --- Departments: Department Desk ---
	'it-release': { role: 'it', desk: DEPT, sample: 'Arman Sheikh' },
	'acct-clearance': { role: 'accounts', desk: DEPT, tab: 'clear', sample: 'Arman Sheikh' },
	'acct-pay': { role: 'accounts', desk: DEPT, tab: 'pay', sample: 'Delwar Hossain' },
	'acct-recover': { role: 'accounts', desk: DEPT, tab: 'pay', sample: 'Mizanur Rahman' },
	'rsm-verify': { role: 'rsm', desk: DEPT, sample: 'Shewly Begum' },
	'sa-sign': { role: 'salesAdmin', desk: DEPT, tab: 'route', sample: 'Tareq Aziz' },
	'sa-release': { role: 'salesAdmin', desk: DEPT, tab: 'clear', sample: 'Shewly Begum' },

	// --- Approvers: Approval Desk ---
	'iac-pending': { role: 'iac', desk: APPROVAL, sample: 'Farzana Yeasmin' },
	'iac-returned': { role: 'iac', desk: APPROVAL, sample: 'Sharmin Nahar' },
	'iac-rejected': { role: 'iac', desk: APPROVAL, sample: 'Sabbir Ahmed' },
	'hiac-pending': { role: 'headIac', desk: APPROVAL, sample: 'Hasan Mahmud' },
	'cfo-pending': { role: 'cfo', desk: APPROVAL, sample: 'Nilufa Yasmin' },
	'cfo-signed': { role: 'cfo', desk: APPROVAL, sample: 'Tamanna Haque' },
	'gcpo-pending': { role: 'gcpo', desk: APPROVAL, sample: 'Asif Iqbal' }
};

// A name that matches no sample would open the desk's list instead of the case
for (const [id, d] of Object.entries(DEMO)) if (!sampleId(d.sample)) console.warn(`Offboarding map demo "${id}": no sample case for ${d.sample}`);

/** Switches to the state's role and restores the sample cases; returns false for an unknown id */
export function applyDemo(id: string): boolean {
	const d = DEMO[id];
	if (!d) return false;
	roleContext.use(d.role);
	registry.refreshSamples();
	return true;
}

/** The address that opens a state: the desk, its case and tab, with ?demo= added */
export function demoHref(id: string): string {
	const d = DEMO[id];
	if (!d) return '';
	const q = new URLSearchParams();
	if (d.tab) q.set('tab', d.tab);
	const c = sampleId(d.sample);
	if (c) q.set('case', c);
	q.set('demo', id);
	return `/offboarding-management/${d.desk}?${q}`;
}
