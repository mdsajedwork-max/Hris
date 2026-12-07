// Mock employee master for L&D until NEOS HRIS core is connected (FR-11.1).
// Also the participant helpers: who a chip covers, the combined audience, and IDs pasted or uploaded in bulk.

export type EmploymentType = 'Permanent' | 'Contractual' | 'Probation' | 'Intern';
export type EmployeeCategory = 'Management' | 'Non-management' | 'Worker';

export interface Employee {
	id: string;
	name: string;
	department: string;
	designation: string;
	employmentType: EmploymentType;
	category: EmployeeCategory;
	/** Reporting supervisor (ld-tna-master-data); none at the top of the tree */
	supervisorId?: string;
	/** Business (company) and work location: TNA cycle eligibility and demand filters (ld-tna-cycle-mdp) */
	business: string;
	location: string;
	/** ERP profile on the MDP (doc §4.2; ld-tna-mdp-record): ISO dates, the position title, official contact */
	dob?: string;
	joiningDate?: string;
	currentPosition?: string;
	jobStartedOn?: string;
	email?: string;
	mobile?: string;
}

export const DEPARTMENTS = ['Sales', 'Factory', 'Finance', 'HR', 'IT', 'L&D'];
export const EMPLOYMENT_TYPES: EmploymentType[] = ['Permanent', 'Contractual', 'Probation', 'Intern'];
export const CATEGORIES: EmployeeCategory[] = ['Management', 'Non-management', 'Worker'];
export const DESIGNATIONS = ['Manager', 'Senior Executive', 'Executive', 'Officer', 'Operator'];
export const BUSINESSES = ['Corporate', 'Foods', 'Beverages'];
export const LOCATIONS = ['Head Office', 'Plant A', 'Plant B', 'North Region', 'South Region'];

const categoryOf = (designation: string): EmployeeCategory => (designation === 'Manager' ? 'Management' : designation === 'Operator' ? 'Worker' : 'Non-management');

// Named people the rest of the mock refers to (trainers, the offboarding supervisor)
const NAMED: Omit<Employee, 'category' | 'business' | 'location'>[] = [
	{ id: 'E1001', name: 'Farhana Haque', department: 'L&D', designation: 'Manager', employmentType: 'Permanent' },
	{ id: 'E1002', name: 'Tanvir Ahmed', department: 'Factory', designation: 'Manager', employmentType: 'Permanent' },
	{ id: 'E1003', name: 'Rahim Chowdhury', department: 'Sales', designation: 'Manager', employmentType: 'Permanent' }
];

const FIRST = ['Tahsin', 'Mahira', 'Zubair', 'Sumaiya', 'Fardin', 'Ishrat', 'Nayeem', 'Bithi', 'Rony', 'Anika', 'Shakil', 'Maliha', 'Touhid', 'Jerin', 'Sabbir', 'Tithi', 'Kabir', 'Orpita', 'Mehedi', 'Lipi'];
const LAST = ['Siddique', 'Roy', 'Mondal', 'Khatun', 'Mahmud', 'Nahar', 'Sarker', 'Parvez', 'Talukder', 'Mia', 'Biswas', 'Bhuiyan'];

// Senior leadership (band L1), one head per department, appended so earlier IDs stay put (ld-tna-master-data); designations as named in the TNA master sheet
const HEADS: Omit<Employee, 'category' | 'business' | 'location'>[] = [
	{ id: 'E1041', name: 'Mahbub Alam', department: 'Sales', designation: 'National Sales Manager', employmentType: 'Permanent' },
	{ id: 'E1042', name: 'Shahnaz Parvin', department: 'Factory', designation: 'General Manager', employmentType: 'Permanent' },
	{ id: 'E1043', name: 'Anwar Hossain', department: 'Finance', designation: 'CFO', employmentType: 'Permanent' },
	{ id: 'E1044', name: 'Rokeya Sultana', department: 'HR', designation: 'Deputy General Manager', employmentType: 'Permanent' },
	{ id: 'E1045', name: 'Kazi Faisal', department: 'IT', designation: 'Director', employmentType: 'Permanent' },
	{ id: 'E1046', name: 'Nusrat Jahan', department: 'L&D', designation: 'Assistant General Manager', employmentType: 'Permanent' }
];

type Unplaced = Omit<Employee, 'business' | 'location'>;

/** Heads and support departments sit at Head Office (Corporate); Sales and Factory staff split over two businesses and two places, by ID */
function withPlace(e: Unplaced): Employee {
	const k = Number(e.id.slice(1));
	if (HEADS.some((h) => h.id === e.id) || (e.department !== 'Sales' && e.department !== 'Factory')) return { ...e, business: 'Corporate', location: 'Head Office' };
	const second = Math.floor(k / 2) % 2 === 1;
	return { ...e, business: k % 2 ? 'Beverages' : 'Foods', location: e.department === 'Factory' ? (second ? 'Plant B' : 'Plant A') : second ? 'South Region' : 'North Region' };
}

const pad = (n: number) => String(n).padStart(2, '0');
const seenEmails = new Set<string>();
/** Date of birth, joining date, current position, present-job start, official email and mobile, fixed by the staff ID so the sample never changes */
function withProfile(e: Employee): Employee {
	const k = Number(e.id.slice(1));
	const born = 1975 + ((k * 7) % 26);
	const joined = Math.min(2023, Math.max(born + 22, 2008 + ((k * 3) % 16)));
	const started = Math.min(2025, joined + (k % 4));
	const date = (y: number, salt: number) => `${y}-${pad(((k * salt) % 12) + 1)}-${pad(((k * (salt + 2)) % 28) + 1)}`;
	const [first, ...rest] = e.name.toLowerCase().replace(/[^a-z ]/g, '').split(' ');
	let email = `${first}.${rest.join('') || 'staff'}@neoscorp.example`;
	if (seenEmails.has(email)) email = email.replace('@', `${k}@`);
	seenEmails.add(email);
	return { ...e, dob: date(born, 5), joiningDate: date(joined, 3), currentPosition: `${e.designation}, ${e.department}`, jobStartedOn: date(started, 7), email, mobile: `+8801${7 + (k % 3)}${String(10000000 + ((k * 7919) % 89999999)).slice(0, 8)}` };
}

/** Staff report to their department's first Manager, Managers to the department head, heads to no one */
function withSupervisors<T extends Unplaced>(list: T[]): T[] {
	const head = (d: string) => HEADS.find((h) => h.department === d)?.id;
	const manager = (d: string) => list.find((e) => e.department === d && e.designation === 'Manager')?.id;
	return list.map((e) => {
		const supervisorId = HEADS.some((h) => h.id === e.id) ? undefined : e.designation === 'Manager' ? head(e.department) : (manager(e.department) ?? head(e.department));
		return supervisorId ? { ...e, supervisorId } : e;
	});
}

export const EMPLOYEES: Employee[] = withSupervisors([
	...NAMED.map((e) => ({ ...e, category: categoryOf(e.designation) })),
	// Deterministic spread over departments, designations and types
	...Array.from({ length: 37 }, (_, i) => {
		const designation = DESIGNATIONS[(i * 3 + 1) % DESIGNATIONS.length];
		return {
			id: `E${1004 + i}`,
			name: `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`,
			department: DEPARTMENTS[i % DEPARTMENTS.length],
			designation,
			employmentType: EMPLOYMENT_TYPES[i % 7 === 0 ? 3 : i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0],
			category: categoryOf(designation)
		};
	}),
	...HEADS.map((e) => ({ ...e, category: 'Management' as const }))
]).map(withPlace).map(withProfile);

/** Who the seeded trainings were launched to: the L1 heads joined later, so seeds keep their participants */
export const SEED_ROSTER = EMPLOYEES.filter((e) => !HEADS.some((h) => h.id === e.id));

export const employeeById = (id: string, list = EMPLOYEES) => list.find((e) => e.id === id);

// --- Audience ---------------------------------------------------------------------------------

export type ChipKind = 'employee' | 'department' | 'employmentType' | 'designation' | 'category' | 'bulk';

/** One pick in the People box. Bulk chips carry the IDs they resolved to. */
export interface Chip {
	kind: ChipKind;
	value: string;
	label: string;
	ids?: string[];
}

export const CHIP_GROUP: Record<ChipKind, string> = {
	employee: 'Person',
	department: 'Department',
	employmentType: 'Employment type',
	designation: 'Designation',
	category: 'Category',
	bulk: 'Bulk'
};

export function chipMembers(c: Chip, list = EMPLOYEES): string[] {
	switch (c.kind) {
		case 'employee':
			return [c.value];
		case 'bulk':
			return c.ids ?? [];
		default:
			return list.filter((e) => e[c.kind as 'department' | 'employmentType' | 'designation' | 'category'] === c.value).map((e) => e.id);
	}
}

/** Everyone any chip covers, once each, minus the people unticked; in master order */
export function resolveAudience(chips: Chip[], excluded: string[], list = EMPLOYEES): string[] {
	const ids = new Set(chips.flatMap((c) => chipMembers(c, list)));
	for (const x of excluded) ids.delete(x);
	return list.filter((e) => ids.has(e.id)).map((e) => e.id);
}

/** Splits pasted text or a CSV into IDs. Tokens without a digit (headers, names) are ignored. */
export function parseIds(text: string, list = EMPLOYEES): { found: string[]; unknown: string[] } {
	const tokens = [...new Set(text.split(/[\s,;"']+/).map((t) => t.trim().toUpperCase()).filter((t) => /\d/.test(t)))];
	const known = new Set(list.map((e) => e.id.toUpperCase()));
	return { found: tokens.filter((t) => known.has(t)), unknown: tokens.filter((t) => !known.has(t)) };
}

/** Suggestions for the People box: people by name or ID, then every group whose name matches */
export function suggestChips(query: string, list = EMPLOYEES, limit = 8): Chip[] {
	const q = query.trim().toLowerCase();
	if (!q) return [];
	const groups: Chip[] = [
		...DEPARTMENTS.map((v) => ({ kind: 'department' as const, value: v, label: v })),
		...EMPLOYMENT_TYPES.map((v) => ({ kind: 'employmentType' as const, value: v, label: v })),
		...DESIGNATIONS.map((v) => ({ kind: 'designation' as const, value: v, label: v })),
		...CATEGORIES.map((v) => ({ kind: 'category' as const, value: v, label: v }))
	].filter((g) => g.label.toLowerCase().includes(q));
	const people = list.filter((e) => e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q)).map((e) => ({ kind: 'employee' as const, value: e.id, label: e.name }));
	return [...groups, ...people].slice(0, limit);
}
