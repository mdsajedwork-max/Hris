// Which checklist a clearance starts with for one employee (clearance-checklist-by-department). Pure, no imports, so
// its self-check runs with plain Node: `node --experimental-strip-types scripts/checklist.check.ts`.

/** An employee department's own version of a clearance checklist */
export interface DeptList {
	dept: string;
	/** add: the global items, then these; replace: only these */
	mode: 'add' | 'replace';
	items: string[];
}

/** Department names compared without case or extra spaces ("sales " = "Sales") */
export const normDept = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

/** The items a clearance gets for an employee of `department`: their department's list if any, else the global one */
export function resolveChecklist(global: string[] = [], byDept: DeptList[] = [], department = ''): string[] {
	const d = byDept.find((x) => normDept(x.dept) === normDept(department));
	const list = !d ? global : d.mode === 'replace' ? d.items : [...global, ...d.items];
	// An item in both the global and the department list appears once
	const seen = new Set<string>();
	return list.filter((l) => {
		const k = l.trim().toLowerCase();
		if (!k || seen.has(k)) return false;
		seen.add(k);
		return true;
	});
}
