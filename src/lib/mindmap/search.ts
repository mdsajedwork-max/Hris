// Mind map search in everyday words. A query word matches a shape when the word, its stem, or one of its topic words
// appears in the shape's label, note or who. TOPICS maps plain words people use to the terms the maps are written in,
// so "money" finds settlement and payment, "laptop" finds IT. Pure: scripts/mapsearch.check.ts runs it under Node.

/** Everyday word -> words the maps use. Keys and values are lower case; values can be phrases. */
export const TOPICS: Record<string, string[]> = {
	// Leaving
	quit: ['resign', 'exit', 'leav'],
	leave: ['resign', 'exit', 'leav'],
	leaving: ['resign', 'exit', 'leav'],
	resign: ['resign', 'exit'],
	offboard: ['exit', 'resign', 'offboarding'],
	fired: ['dismissal', 'termination', 'discharge'],
	sacked: ['dismissal', 'termination', 'discharge'],
	terminate: ['termination', 'dismissal'],
	retire: ['retirement'],
	died: ['death', 'nominee'],
	dead: ['death', 'nominee'],
	passed: ['death', 'nominee'],
	cancel: ['withdraw'],
	undo: ['withdraw', 'back'],
	stay: ['withdraw'],
	start: ['start', 'apply', 'submit', 'create'],
	form: ['apply', 'form', 'step'],
	// People
	boss: ['supervisor', 'manager', 'head of department'],
	manager: ['supervisor', 'manager', 'head'],
	hr: ['hr', 'human resources', 'exit desk'],
	replacement: ['successor', 'handover'],
	successor: ['successor', 'handover'],
	auditor: ['iac', 'audit'],
	audit: ['iac', 'audit'],
	finance: ['accounts', 'cfo', 'f&a', 'finance'],
	director: ['director', 'gcpo', 'unit director'],
	admin: ['admin', 'system admin', 'super admin'],
	employee: ['employee', 'self exit', 'tracker'],
	me: ['employee', 'self exit', 'tracker'],
	// Money
	money: ['settlement', 'payment', 'pay', 'dues', 'top sheet', 'salary', 'amount'],
	pay: ['payment', 'pay', 'settlement', 'salary'],
	paid: ['payment', 'paid', 'cheque'],
	salary: ['salary', 'settlement', 'top sheet'],
	cheque: ['cheque', 'payment'],
	bank: ['payment', 'online', 'cheque'],
	owe: ['dues', 'deduction', 'advance', 'loan'],
	debt: ['dues', 'advance', 'loan'],
	loan: ['loan', 'advance', 'dues'],
	deduction: ['deduct', 'dues', 'shortfall', 'damage'],
	fine: ['damage', 'deduct', 'dues'],
	calculation: ['top sheet', 'estimate', 'settlement'],
	gratuity: ['gratuity', 'benefit', 'pf'],
	pf: ['provident', 'benefit', 'pf'],
	// Things to return
	laptop: ['it', 'asset', 'gadget', 'device'],
	computer: ['it', 'asset', 'gadget'],
	phone: ['it', 'asset', 'mobile', 'gadget'],
	email: ['it', 'login', 'access'],
	password: ['it', 'login', 'access'],
	card: ['id card', 'admin', 'asset'],
	stuff: ['asset', 'checklist', 'return', 'clearance'],
	return: ['return', 'asset', 'checklist', 'clearance'],
	damage: ['damage', 'asset'],
	broken: ['damage', 'asset'],
	food: ['canteen'],
	lunch: ['canteen'],
	shop: ['aefps', 'fair price'],
	car: ['admin', 'asset', 'vehicle'],
	// Steps and checks
	checklist: ['checklist', 'item', 'clearance'],
	items: ['checklist', 'item'],
	clearance: ['clearance', 'release'],
	clear: ['clearance', 'release', 'cleared'],
	approve: ['approval', 'approve', 'sign', 'decides', 'accept'],
	approval: ['approval', 'approve', 'sign', 'decides'],
	sign: ['sign', 'signature', 'approval'],
	reject: ['reject', 'returned', 'back'],
	accept: ['accept', 'acceptance'],
	handover: ['handover', 'hand over', 'successor'],
	notice: ['notice', 'shortfall', 'last working day'],
	lastday: ['last working day', 'last day'],
	late: ['overdue', 'sla', 'escalat', 'delay', 'notices'],
	delay: ['overdue', 'sla', 'escalat'],
	deadline: ['sla', 'due', 'overdue'],
	alert: ['notices', 'overdue', 'escalat'],
	warning: ['notices', 'overdue'],
	todo: ['needs you', 'inbox', 'queue'],
	tasks: ['needs you', 'exit tasks', 'task', 'queue'],
	interview: ['exit interview', 'interview', 'questions', 'answers'],
	survey: ['exit interview', 'questions', 'answers'],
	feedback: ['exit interview', 'answers', 'comment', 'suggestion'],
	questions: ['exit interview', 'questions'],
	comment: ['comment', 'note', 'message'],
	chat: ['comment', 'message'],
	// Documents
	letter: ['letter', 'release', 'acceptance', 'certificate', 'template'],
	certificate: ['certificate', 'experience'],
	document: ['letter', 'certificate', 'template', 'form'],
	pdf: ['letter', 'certificate', 'download', 'print'],
	upload: ['attach', 'upload', 'letter'],
	attach: ['attach', 'upload'],
	// Admin and data
	settings: ['settings', 'rules', 'template'],
	config: ['settings', 'rules'],
	rules: ['rules', 'settings', 'notice rules', 'sla'],
	dashboard: ['overview', 'dashboard', 'analytics'],
	stats: ['overview', 'analytics', 'chart', 'figures'],
	analytics: ['overview', 'analytics', 'chart'],
	chart: ['chart', 'overview', 'bar'],
	report: ['report', 'register', 'export'],
	export: ['export', 'csv', 'report', 'download'],
	excel: ['csv', 'export', 'report'],
	csv: ['csv', 'export'],
	print: ['print', 'report'],
	history: ['activity', 'history', 'timeline', 'events'],
	log: ['activity', 'history', 'events'],
	status: ['tracker', 'progress', 'stage', 'status'],
	progress: ['progress', 'tracker', 'stage'],
	where: ['tracker', 'progress', 'stage'],
	map: ['mind map'],
	// Learning (the L&D map)
	training: ['training', 'course', 'learn'],
	course: ['course', 'training'],
	class: ['course', 'training', 'session'],
	learn: ['learn', 'course', 'training', 'lesson'],
	study: ['learn', 'course', 'lesson'],
	teach: ['teach', 'trainer', 'teaching'],
	teacher: ['trainer', 'teach'],
	test: ['assessment', 'quiz', 'exam'],
	exam: ['assessment', 'quiz', 'exam'],
	quiz: ['quiz', 'assessment'],
	marks: ['score', 'grade', 'assessment'],
	grade: ['score', 'grade'],
	join: ['enrol', 'enroll', 'invitation'],
	signup: ['enrol', 'enroll'],
	invite: ['invitation', 'invite'],
	books: ['library', 'knowledge'],
	needs: ['training needs', 'tna'],
	skills: ['skill', 'competenc', 'tna'],
	cycle: ['cycle', 'tna', 'setup'],
	budget: ['budget', 'calendar', 'cost'],
	batch: ['batch', 'plan', 'waitlist'],
	plan: ['mdp', 'plan', 'batch'],
	catalogue: ['lister', 'catalogue', 'course'],
	supervisor: ['supervisor', 'team mdp', 'nominate']
};

/** Rough English stem, so "resigning", "resigned" and "resignation" share "resign" */
export function stem(w: string): string {
	for (const suf of ['ations', 'ation', 'ings', 'ing', 'ment', 'ments', 'ies', 'ed', 'es', 's', 'ion'])
		if (w.length > suf.length + 3 && w.endsWith(suf)) return suf === 'ies' ? w.slice(0, -3) + 'y' : w.slice(0, -suf.length);
	return w;
}

/** Everything one query word can match: itself, its stem, and its topic words (looked up by word and by stem) */
export function alternatives(word: string): { exact: string[]; topic: string[] } {
	const w = word.toLowerCase();
	const s = stem(w);
	const topic = [...(TOPICS[w] ?? []), ...(s !== w ? TOPICS[s] ?? [] : [])];
	return { exact: [...new Set([w, s])], topic: [...new Set(topic)] };
}

/** True when a word starts somewhere in the text (so "it" finds "IT" but not "submit"; "pay" finds "payment") */
const has = (text: string, a: string) => {
	for (let i = text.indexOf(a); i !== -1; i = text.indexOf(a, i + 1)) if (i === 0 || !/[a-z0-9]/.test(text[i - 1])) return true;
	return false;
};

/**
 * How well a shape's text matches a query: 0 best, higher worse, null when some query word matches nothing.
 * The label beats the note and who; a word found as written beats one found through a topic.
 */
export function matchScore(query: string, label: string, extra = ''): number | null {
	const words = query.toLowerCase().split(/[^a-z0-9&]+/).filter((w) => w.length > 1 || /\d/.test(w));
	if (!words.length) return null;
	const l = label.toLowerCase();
	const rest = extra.toLowerCase();
	let score = l.startsWith(query.trim().toLowerCase()) ? 0 : 1;
	for (const w of words) {
		const { exact, topic } = alternatives(w);
		if (exact.some((a) => has(l, a))) continue;
		if (topic.some((a) => has(l, a))) score += 2;
		else if (exact.some((a) => has(rest, a))) score += 3;
		else if (topic.some((a) => has(rest, a))) score += 4;
		else return null;
	}
	return score;
}
