// Sample catalogue loaded on first visit. Dates are relative to today so the desk always has upcoming sessions.
import { daysFromToday, nowIso } from '../../offboardingDates';
import { resolveAudience, SEED_ROSTER, type Chip } from '../employees';
import { seedClusters } from '../tna/groups';
import { ORGS } from './orgs';
import { defaultOf, emptyContent, fromLegacySession, type Attachment, type Audience, type Brief, type Category, type Competency, type Course, type CourseContent, type CourseType, type ElearningCourse, type Facilitator, type IltTraining, type LegacySession, type Question, type SessionMode, type Training } from './types';

const tf = (id: string, text: string, isTrue: boolean): Question => ({
	id,
	type: 'truefalse',
	text,
	options: [
		{ id: 'true', text: 'True' },
		{ id: 'false', text: 'False' }
	],
	correct: [isTrue ? 'true' : 'false'],
	marks: 1
});

/** Sample content for one course: link videos only (files need an upload), a short quiz, and a full final bank */
function conductContent(): CourseContent {
	const statements: [string, boolean][] = [
		['Gifts above the set limit must be declared.', true],
		['A conflict of interest only matters if money changes hands.', false],
		['Concerns can be raised without giving your name.', true],
		['Company data may be shared with family if it helps them.', false],
		['Managers must act on concerns raised to them.', true]
	];
	return {
		modules: [
			{
				id: 'm-1',
				title: 'Why the code matters',
				description: 'What the code covers and who it applies to.',
				lessons: [
					{ id: 'l-1', title: 'Welcome', details: 'A short introduction to the course.', video: { kind: 'link', url: '/ld-samples/flower.mp4' } },
					{ id: 'l-2', title: 'Raising a concern', details: 'The three ways to speak up, and what happens next.', video: { kind: 'link', url: '/ld-samples/friday.mp4' } }
				],
				quiz: { passPct: 60, questions: statements.slice(0, 3).map(([t, v], i) => tf(`q-${i + 1}`, t, v)) }
			}
		],
		// The course rule asks for 20 questions
		finalBank: Array.from({ length: 20 }, (_, i) => tf(`f-${i + 1}`, statements[i % statements.length][0], statements[i % statements.length][1]))
	};
}

const VIDEOS = [
	'/ld-samples/flower.mp4',
	'/ld-samples/friday.mp4',
	// Served from static/ld-samples so they play without reaching an outside host
	'/ld-samples/flower.mp4'
];

const sc = (id: string, text: string, options: string[], right: number, marks = 1): Question => ({
	id,
	type: 'single',
	text,
	options: options.map((t, i) => ({ id: `${id}-o${i}`, text: t })),
	correct: [`${id}-o${right}`],
	marks
});

/**
 * Sample content for a course: each module has its lessons (link videos; files need an upload) and a short quiz,
 * and the final bank cycles the facts given. `facts`: [question, options, index of the right one].
 */
function sampleContent(p: string, modules: { title: string; lessons: string[] }[], facts: [string, string[], number][], bank = 15): CourseContent {
	let v = 0;
	const c: CourseContent = {
		modules: modules.map((m, mi) => ({
			id: `${p}-m${mi + 1}`,
			title: m.title,
			description: `${m.title}: the key ideas and examples.`,
			lessons: m.lessons.map((title, li) => ({ id: `${p}-l${mi + 1}${li + 1}`, title, details: `${title}. Watch the video, then try the points on your own work.`, video: { kind: 'link' as const, url: VIDEOS[v++ % VIDEOS.length] } })),
			quiz: { passPct: 60, questions: facts.slice(mi, mi + 2).map(([t, o, r], qi) => sc(`${p}-q${mi + 1}${qi + 1}`, t, o, r)) }
		})),
		finalBank: Array.from({ length: bank }, (_, i) => {
			const [t, o, r] = facts[i % facts.length];
			return sc(`${p}-f${i + 1}`, i < facts.length ? t : `${t} (${Math.floor(i / facts.length) + 1})`, o, r);
		})
	};
	// The Excel course gets its own hand-made mix (withLessonTypes); every other sample course gets this one
	return p === 'xl' ? c : mixLessonTypes(p, c, facts);
}

/**
 * Sample lesson types for testing (ld-lesson-types-followups), by lesson position in the course:
 * 1 video + must-pass quiz + attachments · 2 text only (a note) · 3 video + test (taking it is enough) ·
 * 4 quiz only · 5 audio · 6 video + must-pass assignment · 7 assignment only · then plain videos
 */
function mixLessonTypes(p: string, c: CourseContent, facts: [string, string[], number][]): CourseContent {
	const qs = (tag: string, n: number) => Array.from({ length: n }, (_, i) => {
		const [t, o, r] = facts[i % facts.length];
		return sc(`${p}-${tag}${i + 1}`, t, o, r);
	});
	const notes = (id: string): Attachment[] => [
		{ id: `${p}-${id}-1`, kind: 'link', name: 'Session notes (TXT)', url: '/ld-samples/excel-cheat-sheet.txt' },
		{ id: `${p}-${id}-2`, kind: 'link', name: 'Further reading', url: 'https://en.wikipedia.org/wiki/Professional_development' }
	];
	const brief = (what: string): Brief => ({ instructions: `${what}\n\nWrite a short answer or upload a document.`, answer: 'both', marks: 10, passMarks: 6 });
	const all = c.modules.flatMap((m) => m.lessons);
	const at = (i: number) => all[i];
	if (at(0)) Object.assign(at(0), { followUp: { kind: 'quiz', mustPass: true, quiz: { passPct: 60, questions: qs('fq', 2) } }, attachments: notes('a1') });
	if (at(1)) Object.assign(at(1), { kind: 'text', video: null, body: `This note sums up "${at(1).title}" so you can come back to it on the job.

## What good looks like
- You know what is expected of you before you start.
- You keep the other person informed as you go.
- You check the result against what was asked.

## Try it this week
1. Pick one real case from your work.
2. Apply the points above, one at a time.
3. Note what worked and what you would change.

> Stuck on something? Ask your trainer, or open the resources for this lesson.`, attachments: notes('a2').slice(0, 1) });
	if (at(2)) Object.assign(at(2), { followUp: { kind: 'test', mustPass: false, quiz: { passPct: 70, questions: qs('ft', 3) } } });
	if (at(3)) Object.assign(at(3), { kind: 'quiz', video: null, mustPass: false, quiz: { passPct: 50, questions: qs('lq', 2) } });
	if (at(4)) Object.assign(at(4), { kind: 'audio', video: null, audio: { kind: 'link', url: '/ld-samples/t-rex-roar.mp3' } });
	if (at(5)) Object.assign(at(5), { followUp: { kind: 'assignment', mustPass: true, assignment: brief(`Apply "${at(5).title}" to one task from your own week and describe what you did.`) }, attachments: notes('a6') });
	if (at(6)) Object.assign(at(6), { kind: 'assignment', video: null, mustPass: false, assignment: brief(`Share one example of "${at(6).title}" from your team.`) });
	return c;
}

/** Sample lesson types on the Excel course (ld-lesson-types-followups): a must-pass quiz follow-up with notes attached,
 *  a text lesson, an assignment follow-up, an audio lesson and a quiz-only lesson */
function withLessonTypes(c: CourseContent): CourseContent {
	const [m1, m2] = c.modules;
	const [l11, l12] = m1.lessons;
	l11.followUp = { kind: 'quiz', mustPass: true, quiz: { passPct: 70, questions: [sc('xl-fq1', 'A named range is…', ['A name for a cell or block of cells', 'A sheet tab colour', 'A chart type'], 0), sc('xl-fq2', 'Ctrl+T turns a range into…', ['A table', 'A pivot', 'A macro'], 0)] } };
	l11.attachments = [
		{ id: 'xl-at1', kind: 'link', name: 'Formulas cheat sheet (TXT)', url: '/ld-samples/excel-cheat-sheet.txt' },
		{ id: 'xl-at2', kind: 'link', name: 'Microsoft guide: named ranges', url: 'https://support.microsoft.com/en-us/office/define-and-use-names-in-formulas-4d0f13ac-53b7-422e-afd2-abd7ff379c64' }
	];
	l12.followUp = { kind: 'assignment', mustPass: true, assignment: { instructions: 'Download the cheat sheet from the first lesson, remove the duplicate rows from your own month-end data, and hand in the cleaned file (or describe what you removed).', answer: 'both', marks: 10, passMarks: 6 } };
	m1.lessons = [l11, { id: 'xl-t1', title: 'Why clean data matters', details: '', video: null, kind: 'text', body: `Messy data gives wrong totals.

Before any pivot or lookup, check three things:
1. One header row, no merged cells.
2. No blank rows inside the data.
3. One kind of value per column (no "N/A" among numbers).` }, l12];
	m2.lessons = [
		...m2.lessons.slice(0, 1),
		{ id: 'xl-q1', title: 'Check: pivot tables', details: '', video: null, kind: 'quiz', mustPass: false, quiz: { passPct: 60, questions: [sc('xl-qq1', 'Where do you drag a field to total it?', ['Values', 'Filters', 'Columns'], 0)] } },
		{ id: 'xl-a1', title: 'Podcast: building the month-end pack', details: 'A short talk on how the finance team builds its pack.', video: null, kind: 'audio', audio: { kind: 'link', url: '/ld-samples/t-rex-roar.mp3' } },
		...m2.lessons.slice(1)
	];
	return c;
}

export const DEFAULT_EMAIL = {
	subject: 'You have been enrolled in {{course}}',
	body: 'Dear {{name}},\n\nYou have been enrolled in {{course}}. Please complete it by {{due}}.\n\nRegards,\nLearning & Development'
};

export const DEFAULT_ILT_EMAIL = {
	subject: 'You are invited to {{course}}',
	body: 'Dear {{name}},\n\nYou are invited to {{course}}. Please attend these sessions:\n{{sessions}}\n\nRegards,\nLearning & Development'
};

// --- Catalogue: the TNA master sheet (TNA plan, Appendix A.2 and A.3), one row per sheet row ----------
// Levels: T Top, M Mid, J Junior, as ticked in the sheet. A title in several places is one course with several Types.

type Row = [title: string, levels: string];

const SOFT: Row[] = [
	['Agile / Situational Leadership', 'TM'],
	['Change Management', 'TM'],
	['Stress Management', 'TMJ'],
	['Problem Solving & Decision Making', 'M'],
	['Effective Supervisory Management', 'M'],
	['Effective Coaching for Result', 'TM'],
	['The Art of Effective Feedback', 'M'],
	['Conflict Management', 'TM'],
	['Training of Trainers (TOT)', 'MJ'],
	['DISC Model for Effective Communication Skills', 'MJ'],
	['Leadership and Emotional Intelligence', 'TM'],
	['Strategic Growth Mindset', 'TM'],
	['Professional Etiquettes', 'MJ'],
	['Negotiation Master Class', 'TM'],
	['Customer Service Excellence', 'MJ'],
	['Effective Customer Response Handling Techniques', 'MJ'],
	['SWOT Analysis for Designing Future', 'MJ'],
	['Art of Priority Management', 'MJ'],
	['Presentation Skills', 'MJ'],
	['Effective Meeting Conduction', 'J'],
	['Leaders Communication Skill', 'M'],
	['Personal Leadership for Success', 'J'],
	['Ansoff Matrix: Strategy for Growth', 'MJ'],
	['Response Handling: Complaints to Opportunities', 'MJ'],
	['High Impact Leadership Programme', 'T'],
	['Leading and Building a Culture of Innovation', 'T'],
	['Managerial Leadership and Team Effectiveness', 'T'],
	['Business Leadership Programme', 'T'],
	['Managerial Competencies for 21st Century', 'M'],
	['Strategic Thinking for Business Growth', 'TM'],
	['Workplace Efficiency & Productivity Improvement', 'MJ'],
	['Artificial Intelligence for Enhancing Productivity', 'TM']
];

const IT: Row[] = [
	['Excel Essentials – Basic Level', 'TMJ'],
	['Excel Formulas & Functions – Level 1', 'TMJ'],
	['Excel Charts & Data Visualisation', 'TMJ'],
	['Conditional Formatting & Data Highlighting', 'TMJ'],
	['Advanced Formulas – VLOOKUP & XLOOKUP', 'TMJ'],
	['PivotTables & PivotCharts for Reporting', 'TMJ'],
	['Excel Dashboards & Business Reporting', 'TMJ'],
	['Microsoft Excel - Advance Level', 'TMJ'],
	['MS PowerPoint - Basic Level', 'TMJ'],
	['MS PowerPoint - Advance Level', 'TMJ'],
	['AI-Powered PowerPoint Presentation Creation', 'TMJ'],
	['Mastering Microsoft Outlook', 'TMJ']
];

const PHYSIO: Row[] = [
	['Text Neck Syndrome', 'TMJ'],
	['Ergonomics Rehabilitation', 'TMJ'],
	['Flexibility and Stretching', 'TMJ'],
	['Back Pain and Its Management', 'TMJ']
];

const DATA_STRATEGY: Row = ['Turning Data into Strategy: From Insight to Action', 'TMJ'];
const FORECASTING: Row = ['Forecasting the Future: Data-Driven Financial Planning', 'TMJ'];
const SUPPLY_EXCELLENCE: Row = ['Supply Chain Excellence: Modern Practices & Global Dynamics', 'MJ'];
const PROCUREMENT: Row = ['Procurement Planning and Cost Optimization', 'TMJ'];
const INVENTORY: Row = ['Inventory Management and Control', 'MJ'];
const EFFICIENCY: Row = ['Workplace Efficiency & Productivity Improvement', 'MJ'];
const BEHAVIORAL: Row = ['Behavioral Economics in FMCG Marketing', 'TMJ'];

/** Functional titles by cluster id (Training Needs clusters) */
const FUNCTIONAL: Record<string, Row[]> = {
	finance: [['Credit Management', 'MJ'], FORECASTING, ['Building a Resilient Financial Plan: Lessons from Crisis Management', 'TMJ'], DATA_STRATEGY],
	admin: [['Inventory and Warehouse Management', 'MJ'], ['Legal Issues of Land and Property Management', 'TMJ']],
	architecture: [SUPPLY_EXCELLENCE, PROCUREMENT, DATA_STRATEGY],
	brand: [
		['Marketing Communication & Branding', 'MJ'],
		['Digital Marketing', 'MJ'],
		['Blue Ocean Strategy', 'TMJ'],
		['Marketing Applications of Machine Learning & AI', 'TM'],
		['Training of Trainer (TOT) for Marketers', 'MJ'],
		DATA_STRATEGY,
		['Pricing to Drive Profits', 'TM']
	],
	bd: [BEHAVIORAL, FORECASTING],
	civil: [PROCUREMENT, INVENTORY, EFFICIENCY],
	event: [['Marketing / Communication', 'MJ'], ['Event Management', 'MJ'], ['Stakeholder Management', 'TMJ'], ['Strategic Authority & Delegation', 'T']],
	export: [SUPPLY_EXCELLENCE, ['Advanced Negotiation Skill', 'TMJ']],
	factory: [
		['FSSC 22000: Food Safety Management System', 'TMJ'],
		['5S for Productivity Improvement', 'TMJ'],
		['Workplace Efficiency & Productivity Improvement', 'TMJ'],
		['Lean Six Sigma', 'TMJ'],
		['Kaizen: A Simplified Approach for Opertional Excellence', 'TMJ'],
		['Total Productive Maintenance (TPM): Minimizing Downtime', 'TMJ'],
		['Awareness of KPI, JD & SOP', 'TMJ'],
		['Factory Administration & Compliance Management', 'TMJ'],
		['Bangladesh Labour Law', 'TMJ']
	],
	fps: [
		['Customer Service Excellence', 'MJ'],
		['Customer Relationship Management', 'TMJ'],
		['Selling Skills Workshop', 'MJ'],
		['Inventory and Warehouse Management', 'TMJ'],
		BEHAVIORAL,
		['Response Handling: Complaints to Opportunities', 'MJ']
	],
	hr: [
		['Competency Based Interviewing', 'TM'],
		['Behavioral Interviewing Techniques', 'TM'],
		['Talent Management and Succession Planning', 'TM'],
		['Bangladesh Labour Law', 'TMJ'],
		['Training of Trainers (TOT)', 'MJ'],
		EFFICIENCY
	],
	audit: [['Procurement Risk and Fraud Prevention', 'TMJ'], ['Legal Issues of Land and Property Management', 'TMJ']],
	it: [['Marketing Applications of Machine Learning & AI', 'TM'], DATA_STRATEGY, ['Cybersecurity Awareness & Data Protection', 'TMJ']],
	ops: [['Technical Training for Non-Technical Personnel', 'J'], SUPPLY_EXCELLENCE, INVENTORY, DATA_STRATEGY],
	sales: [
		['Selling Skills Workshop', 'MJ'],
		['Selling Skills Follow-Up', 'M'],
		['B2B Selling Strategy', 'MJ'],
		['B2B Lead Generation', 'TMJ'],
		['Customer Relationship Management', 'TMJ'],
		['Customer Service Excellence', 'MJ'],
		['Productivity Improvement of Sales Personnel', 'MJ'],
		['Negotiation Strategies: Creating and Maximizing Value', 'T'],
		BEHAVIORAL,
		['Negotiating and Influencing Skills for Leaders', 'TM']
	],
	security: [EFFICIENCY, ['Professional Etiquettes', 'MJ']],
	supply: [SUPPLY_EXCELLENCE, INVENTORY, PROCUREMENT, ['Advanced Negotiation Skill', 'TMJ'], DATA_STRATEGY]
};

const LEVEL_IDS: Record<string, string> = { T: 'top', M: 'mid', J: 'junior' };
export const titleSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The sample folders and their course records: Common Training by level, Functional Training by cluster */
export function seedCatalogue(): { categories: Category[]; courses: Course[] } {
	const courses = new Map<string, Course>();
	const types = (key: string, rows: Row[], competency: Competency): CourseType[] =>
		rows.map(([title, levels]) => {
			const slug = titleSlug(title);
			if (!courses.has(slug)) courses.set(slug, { id: `crs-${slug}`, title, defaultType: 'In-house', competency });
			const t: CourseType = { id: `type-${key}-${slug}`, name: title, active: true, courseId: `crs-${slug}` };
			if (levels.length < 3) t.seenBy = { levels: [...levels].map((l) => LEVEL_IDS[l]), clusters: [] };
			return t;
		});
	const common: Category = {
		id: 'cat-common',
		name: 'Common Training',
		active: true,
		certificateDesign: 'modern',
		subs: [
			{ id: 'sub-soft', name: 'Soft Skills', active: true, types: types('soft', SOFT, 'Soft Skills') },
			{ id: 'sub-it', name: 'IT Skills', active: true, types: types('it', IT, 'IT Skills') },
			{ id: 'sub-physio', name: 'Physio', active: true, types: types('physio', PHYSIO, 'Physio') }
		]
	};
	const functional: Category = {
		id: 'cat-functional',
		name: 'Functional Training',
		active: true,
		certificateDesign: 'classic',
		subs: seedClusters().map((c) => ({ id: `sub-fn-${c.id}`, name: c.name, active: true, seenBy: { levels: [], clusters: [c.id] }, types: types(`fn-${c.id}`, FUNCTIONAL[c.id] ?? [], 'Functional') }))
	};
	return { categories: [common, functional], courses: [...courses.values()] };
}

export const seedCategories = (): Category[] => seedCatalogue().categories;

export function seedFacilitators(): Facilitator[] {
	return [
		{ id: 'fac-3', name: 'Dr. Sharmeen Ahsan', designation: 'Consultant', organization: 'IBA, University of Dhaka', phone: '01711000003', email: 'sharmeen.ahsan@example.com', expertise: 'Leadership', active: true },
		{ id: 'fac-4', name: 'Ashiqur Rahman', designation: 'Trainer', organization: 'LearnWise Bangladesh', phone: '01711000004', email: 'ashiqur.rahman@example.com', expertise: 'Power BI', active: false }
	];
}

const BY = 'L&D Admin';

/** Optional e-learning courses people ask for in their MDP's Course column; nobody is enrolled until HR approves an MDP.
 *  [id, title, sub-category, what it teaches, two modules] */
const MDP_COURSES: [string, string, string, string, [string, string[]][]][] = [
	['t-30', 'Stress Management', 'sub-soft', 'Spot the signs of stress and keep it in check.', [['Knowing your stress', ['What stress does', 'Your triggers']], ['Handling it', ['Breathing and breaks', 'Asking for help']]]],
	['t-31', 'Art of Priority Management', 'sub-soft', 'Decide what matters first and protect time for it.', [['Sorting the work', ['Urgent or important', 'The daily top three']], ['Keeping to it', ['Saying no', 'Weekly review']]]],
	['t-32', 'Presentation Skills', 'sub-soft', 'Plan a clear talk and deliver it with confidence.', [['Planning', ['One key message', 'A simple structure']], ['Delivering', ['Voice and pace', 'Taking questions']]]],
	['t-33', 'Excel Formulas & Functions – Level 1', 'sub-it', 'The everyday formulas: SUM, IF, COUNTIF and friends.', [['First formulas', ['Cell references', 'SUM and AVERAGE']], ['Logic', ['IF', 'COUNTIF and SUMIF']]]],
	['t-34', 'MS PowerPoint - Basic Level', 'sub-it', 'Build clean slides from a template.', [['Slides', ['Layouts and themes', 'Text and images']], ['Showing it', ['Slide show tools', 'Sharing a deck']]]],
	['t-35', 'Ergonomics Rehabilitation', 'sub-physio', 'Set up your desk and move to avoid strain.', [['Your desk', ['Chair and screen height', 'Keyboard and mouse']], ['Moving', ['Micro-breaks', 'Simple stretches']]]],
	['t-36', 'Back Pain and Its Management', 'sub-physio', 'Why backs hurt at work and what helps.', [['Causes', ['Posture', 'Lifting']], ['Relief', ['Daily exercises', 'When to see a doctor']]]],
	['t-37', 'Selling Skills Workshop', 'sub-fn-sales', 'Open, question and close a sale.', [['The call', ['Opening', 'Asking the right questions']], ['Closing', ['Handling objections', 'Asking for the order']]]],
	['t-38', 'Credit Management', 'sub-fn-finance', 'Set credit limits and collect on time.', [['Giving credit', ['Checking a customer', 'Setting the limit']], ['Collecting', ['Ageing reports', 'Chasing politely']]]],
	['t-39', 'Competency Based Interviewing', 'sub-fn-hr', 'Ask for evidence, not opinions, in interviews.', [['Preparing', ['Choosing competencies', 'Writing questions']], ['Interviewing', ['STAR answers', 'Scoring fairly']]]],
	['t-40', 'Lean Six Sigma', 'sub-fn-factory', 'Find waste and variation, and remove them.', [['Lean', ['The eight wastes', 'Value stream maps']], ['Six Sigma', ['DMAIC', 'Simple charts']]]],
	['t-41', 'Cybersecurity Awareness & Data Protection', 'sub-fn-it', 'Keep company data safe day to day.', [['Threats', ['Phishing', 'Weak passwords']], ['Protecting data', ['Classifying data', 'Reporting incidents']]]]
];
const mdpCourses = (y: number) =>
	MDP_COURSES.map(([id, title, sub, desc, modules], i) =>
		course({
			id,
			code: `CRS-${y}-${String(30 + i).padStart(3, '0')}`,
			title,
			categoryId: sub.startsWith('sub-fn-') ? 'cat-functional' : 'cat-common',
			subCategoryId: sub,
			typeId: `type-${sub.slice(4)}-${titleSlug(title)}`,
			status: 'published',
			shortDesc: desc,
			points: 60,
			content: sampleContent(`m${i}`, modules.map(([t, lessons]) => ({ title: t, lessons })), [[`Which module does "${modules[0][1][0]}" belong to?`, [modules[0][0], modules[1][0], 'Neither'], 0]], 6)
		})
	);
const NO_AUDIENCE: Audience = { chips: [], excluded: [], startDate: '', endDate: '' };

/** A launched audience: the picks, and the people they covered at launch */
function launched(chips: Chip[], startInDays: number, endInDays: number) {
	return { audience: { chips, excluded: [], startDate: daysFromToday(startInDays), endDate: daysFromToday(endInDays) }, participants: resolveAudience(chips, [], SEED_ROSTER) };
}
const dept = (v: string): Chip => ({ kind: 'department', value: v, label: v });

function course(over: Partial<ElearningCourse> & Pick<ElearningCourse, 'id' | 'code' | 'title' | 'categoryId' | 'subCategoryId' | 'status'>): ElearningCourse {
	const at = nowIso();
	return {
		kind: 'elearning',
		mandatory: false,
		audience: NO_AUDIENCE,
		participants: [],
		certificateIssue: 'review',
		shortDesc: '',
		longDesc: '',
		banner: '',
		durationHours: 2,
		language: 'English',
		difficulty: 'Beginner',
		serial: 1,
		flags: { certificate: false, feedback: false, preAssessment: false, finalAssessment: false },
		visibility: { mode: 'public', orgIds: [] },
		email: { ...DEFAULT_EMAIL },
		content: emptyContent(),
		history: [{ at, by: BY, text: 'Created' }],
		updatedBy: BY,
		updatedAt: at,
		...over
	};
}

/** Sample sessions are written in the stored-before shape (venue and link together) and converted here, one location each */
function ilt(over: Partial<Omit<IltTraining, 'sessions' | 'delivery'>> & { sessions?: LegacySession[]; delivery?: SessionMode } & Pick<IltTraining, 'id' | 'code' | 'title' | 'categoryId' | 'subCategoryId' | 'status'>): IltTraining {
	const at = nowIso();
	const { sessions: legacy = [{ date: '', start: '10:00', venue: '' }], delivery, ...rest } = over;
	return {
		kind: 'ilt',
		mandatory: false,
		audience: NO_AUDIENCE,
		participants: [],
		certificateIssue: 'review',
		trainingType: 'In-house',
		targetAudience: '',
		sessionCount: 1,
		sessionHours: 2,
		certified: false,
		learn: '',
		email: { ...DEFAULT_ILT_EMAIL },
		history: [{ at, by: BY, text: 'Created' }],
		updatedBy: BY,
		updatedAt: at,
		...rest,
		sessions: legacy.map(fromLegacySession),
		delivery: delivery ?? defaultOf(legacy)
	};
}

/** Every employee, as chips: the three employee categories cover the whole company */
const EVERYONE: Chip[] = (['Management', 'Non-management', 'Worker'] as const).map((c) => ({ kind: 'category', value: c, label: c }));

/** Trainings kept to their own small audience, so Browse still has an optional course to request */
const KEEP_AUDIENCE = new Set(['t-10', ...MDP_COURSES.map((c) => c[0])]);

/**
 * Sample learners see about ten courses and ten live trainings each in Courses & Trainings:
 * every launched training is opened to everyone, keeping its dates (new, ongoing and finished courses; past and upcoming sessions).
 */
function forEveryone(t: Training): Training {
	if ((t.status !== 'published' && t.status !== 'archived') || KEEP_AUDIENCE.has(t.id)) return t;
	return { ...t, audience: { ...t.audience, chips: EVERYONE, excluded: [] }, participants: resolveAudience(EVERYONE, [], SEED_ROSTER) };
}

/** Sample recording links by kind (dummy addresses; the help page explains how real ones open) */
const REC_LINKS = [
	(n: string) => `https://zoom.us/rec/share/${n}`,
	(n: string) => `https://teams.microsoft.com/l/meetup-recording/${n}`,
	(n: string) => `https://www.youtube.com/watch?v=${n}`
];
const TODAY_ISO = daysFromToday(0);

/** Kept out of First Aid and invited to one of its recordings, to show invite-only viewing */
const INVITE_ONLY = { trainingId: 't-15', personId: 'E1010' };

/**
 * Sample recordings (ld-recordings-help): one for each held session of a live training, except each training's most
 * recent held session when it has two or more (so "no recording yet" shows too). Keys match the session ("date start").
 */
function withRecordings(t: Training): Training {
	if (t.kind !== 'ilt' || (t.status !== 'published' && t.status !== 'archived')) return t;
	const held = t.sessions.map((s, i) => ({ s, i })).filter(({ s }) => s.date && s.date < TODAY_ISO);
	const take = held.length >= 2 ? held.slice(0, -1) : held;
	const kept = (t.recordings ?? []).filter((r) => !take.some(({ s }) => `${s.date} ${s.start}` === r.sessionKey));
	const made = take.map(({ s, i }, k) => ({
		id: `rec-${t.id}-${i + 1}`,
		sessionKey: `${s.date} ${s.start}`,
		title: `${t.title}: session ${i + 1} recording`,
		link: REC_LINKS[(i + t.id.length) % REC_LINKS.length](`${t.id}-s${i + 1}`),
		addedBy: t.trainer?.source === 'internal' ? t.trainer.id : 'L&D Admin',
		addedAt: `${s.date}T18:00:00.000Z`,
		invited: t.id === INVITE_ONLY.trainingId && k === 0 ? [INVITE_ONLY.personId] : []
	}));
	const participants = t.id === INVITE_ONLY.trainingId ? t.participants.filter((id) => id !== INVITE_ONLY.personId) : t.participants;
	const audience = t.id === INVITE_ONLY.trainingId ? { ...t.audience, excluded: [...t.audience.excluded, INVITE_ONLY.personId] } : t.audience;
	return { ...t, participants, audience, recordings: [...kept, ...made] };
}

export function seedTrainings(): Training[] {
	const y = new Date().getFullYear();
	return ([
		course({
			id: 't-1',
			code: `CRS-${y}-001`,
			title: 'Professional Etiquettes',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-professional-etiquettes',
			status: 'published',
			mandatory: true,
			trainer: { source: 'internal', id: 'E1001' },
			content: conductContent(),
			certificateIssue: 'auto',
			...launched([{ kind: 'category', value: 'Management', label: 'Management' }, dept('Sales')], -10, 30),
			shortDesc: 'What the group expects of every employee, and how to raise a concern.',
			durationHours: 1.5,
			flags: { certificate: true, feedback: true, preAssessment: false, finalAssessment: true },
			assessment: { type: 'all-lessons', questions: 20, fullMark: 100, passPct: 70, minutes: 30, maxAttempts: 3, extraAttempts: true, showAnswers: false }
		}),
		course({
			id: 't-2',
			code: `CRS-${y}-002`,
			title: 'Excel Essentials – Basic Level',
			categoryId: 'cat-common',
			subCategoryId: 'sub-it',
			typeId: 'type-it-excel-essentials-basic-level',
			status: 'published',
			trainer: { source: 'external', id: 'fac-4' },
			// Started three weeks ago and issues certificates after review, so the pending queue has entries
			...launched([dept('Finance'), dept('IT')], -20, 25),
			flags: { certificate: true, feedback: false, preAssessment: false, finalAssessment: false },
			shortDesc: 'Pivot tables, lookups and charts for the month-end pack.',
			content: withLessonTypes(sampleContent('xl', [
				{ title: 'Clean data first', lessons: ['Tables and named ranges', 'Removing duplicates'] },
				{ title: 'Summaries that update', lessons: ['Pivot tables', 'XLOOKUP in practice', 'Charts for the pack'] }
			], [
				['Which feature summarises thousands of rows in seconds?', ['Pivot table', 'Freeze panes', 'Spell check'], 0],
				['XLOOKUP replaces which older pair?', ['VLOOKUP and HLOOKUP', 'SUM and COUNT', 'IF and AND'], 0],
				['A named range helps because…', ['Formulas read clearly', 'Cells turn green', 'Files get smaller'], 0]
			])),
			durationHours: 4,
			difficulty: 'Intermediate',
			visibility: { mode: 'selected', orgIds: [ORGS[0].id, ORGS[1].id] }
		}),
		course({
			id: 't-3',
			code: `CRS-${y}-003`,
			title: 'Effective Coaching for Result',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-effective-coaching-for-result',
			status: 'pending',
			trainer: { source: 'internal', id: 'E1003' },
			shortDesc: 'A practical model for weekly one-to-ones with your team.',
			content: sampleContent('co', [
				{ title: 'The GROW model', lessons: ['Goal and reality', 'Options and the way forward'] },
				{ title: 'Listening well', lessons: ['Open questions', 'Summarising back'] }
			], [
				['What does the G in GROW stand for?', ['Goal', 'Growth', 'Guidance'], 0],
				['An open question usually starts with…', ['What or how', 'Did you', 'Is it'], 0],
				['Summarising back shows that you…', ['Listened', 'Agree', 'Are in charge'], 0],
				['A coach mostly…', ['Asks', 'Tells', 'Decides'], 0]
			], 12),
			durationHours: 3,
			difficulty: 'Intermediate',
			flags: { certificate: true, feedback: true, preAssessment: true, finalAssessment: true },
			assessment: { type: 'per-module', questions: 10, fullMark: 50, passPct: 60, minutes: 20, maxAttempts: 2, extraAttempts: false, showAnswers: true }
		}),
		// Incomplete draft: no short description yet, so it shows under "Needs attention"
		course({ id: 't-4', code: `CRS-${y}-004`, title: 'Text Neck Syndrome', categoryId: 'cat-common', subCategoryId: 'sub-physio', typeId: 'type-physio-text-neck-syndrome', status: 'draft', mandatory: true }),
		course({
			id: 't-5',
			code: `CRS-${y}-005`,
			title: 'Mastering Microsoft Outlook',
			categoryId: 'cat-common',
			subCategoryId: 'sub-it',
			typeId: 'type-it-mastering-microsoft-outlook',
			status: 'archived',
			shortDesc: 'Screens of the retired ERP, kept for reference.',
			trainer: { source: 'internal', id: 'E1002' },
			// A past cohort: its window ended two months ago, so New batch has something to rerun
			...launched([dept('Factory')], -120, -60),
			content: sampleContent('erp', [{ title: 'Getting around', lessons: ['Menus and shortcuts', 'Finding a purchase order'] }], [
				['Where are purchase orders found?', ['Procurement menu', 'HR menu', 'Reports only'], 0],
				['F5 in the old ERP…', ['Refreshes the screen', 'Deletes a record', 'Logs out'], 0]
			]),
			visibility: { mode: 'private', orgIds: [ORGS[2].id] }
		}),
		ilt({
			id: 't-6',
			code: `ILT-${y}-001`,
			title: 'Factory Administration & Compliance Management',
			categoryId: 'cat-functional',
			subCategoryId: 'sub-fn-factory',
			typeId: 'type-fn-factory-factory-administration-compliance-management',
			status: 'published',
			mandatory: true,
			trainer: { source: 'internal', id: 'E1002' },
			// The first session was two days ago, so there is attendance to mark
			...launched([dept('Factory')], -5, 20),
			targetAudience: 'Factory floor supervisors',
			sessionCount: 2,
			sessionHours: 3,
			certified: true,
			learn: 'Evacuation routes, extinguisher use and incident reporting.',
			sessions: [
				{ date: daysFromToday(-2), start: '09:30', venue: 'Factory Training Hall' },
				{ date: daysFromToday(12), start: '09:30', venue: 'Factory Training Hall' }
			],
			// Session 1 ended two days ago, so its recording is listed for the enrolled Factory staff
			recordings: [{ id: 'rec-fac-1', sessionKey: `${daysFromToday(-2)} 09:30`, title: 'Evacuation drill: session 1 recording', link: 'https://zoom.us/rec/share/factory-evac-1', addedBy: 'E1002', addedAt: `${daysFromToday(-1)}T12:00:00.000Z`, invited: [] }]
		}),
		ilt({
			id: 't-7',
			code: `ILT-${y}-002`,
			title: 'Change Management',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-change-management',
			status: 'published',
			trainer: { source: 'external', id: 'fac-3' },
			...launched([{ kind: 'category', value: 'Management', label: 'Management' }], -3, 30),
			trainingType: 'Public',
			targetAudience: 'Department heads',
			sessionCount: 2,
			sessionHours: 6,
			learn: 'How to plan, communicate and sustain organizational change.',
			sessions: [
				{ date: daysFromToday(-20), start: '10:00', venue: 'Corporate Office, Board Room' },
				{ date: daysFromToday(-6), start: '10:00', venue: '', mode: 'online', link: 'https://zoom.us/j/99023418850' }
			]
		}),
		ilt({
			id: 't-8',
			code: `ILT-${y}-003`,
			title: 'Effective Supervisory Management',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-effective-supervisory-management',
			status: 'draft',
			targetAudience: 'Newly promoted team leads',
			sessionCount: 2,
			sessionHours: 4,
			learn: 'Delegation, feedback and running a team meeting.',
			sessions: [
				{ date: daysFromToday(30), start: '10:00', venue: 'Corporate Office' },
				{ date: '', start: '10:00', venue: '' }
			]
		}),
		course({
			id: 't-9',
			code: `CRS-${y}-006`,
			title: 'DISC Model for Effective Communication Skills',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-disc-model-for-effective-communication-skills',
			status: 'published',
			trainer: { source: 'internal', id: 'E1003' },
			certificateIssue: 'auto',
			// Final results are checked by L&D before release (verification queue)
			...launched([dept('HR'), dept('IT')], -14, 21),
			shortDesc: 'Clear emails, better meetings and feedback that lands.',
			durationHours: 2,
			points: 150,
			flags: { certificate: true, feedback: false, preAssessment: false, finalAssessment: true },
			assessment: { type: 'all-lessons', questions: 6, fullMark: 60, passPct: 60, minutes: 10, maxAttempts: 2, extraAttempts: true, showAnswers: true, verifyResults: true },
			content: sampleContent('wc', [
				{ title: 'Writing that gets read', lessons: ['Subject lines that work', 'One email, one ask'] },
				{ title: 'Meetings and feedback', lessons: ['Running a 30-minute meeting', 'Giving feedback with SBI'] }
			], [
				['A good subject line…', ['Says what you need', 'Is left blank', 'Uses capitals'], 0],
				['SBI feedback stands for…', ['Situation, Behaviour, Impact', 'Speak, Be kind, Improve', 'Start, Build, Install'], 0],
				['A meeting needs…', ['An agenda and an owner', 'At least ten people', 'Two hours'], 0],
				['One email should carry…', ['One clear ask', 'Every open topic', 'No greeting'], 0]
			], 12)
		}),
		course({
			id: 't-10',
			code: `CRS-${y}-007`,
			title: 'Art of Priority Management',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-art-of-priority-management',
			status: 'published',
			trainer: { source: 'internal', id: 'E1001' },
			// Optional, a small group so far: everyone else finds it under Browse
			...launched([{ kind: 'employee', value: 'E1004', label: 'E1004' }, { kind: 'employee', value: 'E1010', label: 'E1010' }], -7, 60),
			shortDesc: 'Plan the week, protect focus time and say no politely.',
			durationHours: 1,
			points: 80,
			flags: { certificate: false, feedback: true, preAssessment: false, finalAssessment: false },
			content: sampleContent('tm', [{ title: 'Plan and protect', lessons: ['The weekly plan', 'Blocking focus time', 'Saying no'] }], [
				['Urgent and important tasks are done…', ['First', 'Never', 'Last'], 0],
				['Focus time works best when…', ['It is in the calendar', 'It is kept secret', 'It is after 9 pm'], 0]
			])
		}),
		course({
			id: 't-11',
			code: `CRS-${y}-008`,
			title: 'Customer Service Excellence',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-customer-service-excellence',
			status: 'published',
			mandatory: true,
			trainer: { source: 'internal', id: 'E1003' },
			certificateIssue: 'auto',
			// The window closed last week: some learners are overdue
			...launched([dept('Sales')], -45, -5),
			shortDesc: 'Handling complaints, follow-ups and keeping promises.',
			durationHours: 2.5,
			difficulty: 'Intermediate',
			flags: { certificate: true, feedback: true, preAssessment: false, finalAssessment: true },
			assessment: { type: 'all-lessons', questions: 8, fullMark: 100, passPct: 70, minutes: 15, maxAttempts: 3, extraAttempts: false, showAnswers: false },
			content: sampleContent('cs', [
				{ title: 'Listening to the customer', lessons: ['The first two minutes', 'Calming an angry caller'] },
				{ title: 'Keeping promises', lessons: ['Follow-ups that happen', 'Closing the loop'] }
			], [
				['An angry customer first needs…', ['To be heard', 'A discount', 'A policy quote'], 0],
				['A follow-up promise should include…', ['A date', 'An excuse', 'A manager'], 0],
				['Closing the loop means…', ['Telling the customer it is solved', 'Ending the call fast', 'Deleting the ticket'], 0],
				['The best first reply is…', ['Within one working day', 'Within a month', 'Never'], 0]
			], 16)
		}),
		course({
			id: 't-12',
			code: `CRS-${y}-009`,
			title: 'Cybersecurity Awareness & Data Protection',
			categoryId: 'cat-functional',
			subCategoryId: 'sub-fn-it',
			typeId: 'type-fn-it-cybersecurity-awareness-data-protection',
			status: 'published',
			mandatory: true,
			trainer: { source: 'internal', id: 'E1001' },
			certificateIssue: 'auto',
			// Starts in three days: upcoming, with a pre-test
			...launched([dept('IT'), { kind: 'category', value: 'Management', label: 'Management' }], 3, 40),
			shortDesc: 'Spot phishing, use strong passwords and report incidents.',
			durationHours: 1,
			points: 120,
			flags: { certificate: true, feedback: false, preAssessment: true, finalAssessment: true },
			assessment: { type: 'all-lessons', questions: 5, fullMark: 50, passPct: 80, minutes: 8, maxAttempts: 2, extraAttempts: true, showAnswers: true },
			content: sampleContent('cy', [{ title: 'Everyday security', lessons: ['Spotting phishing', 'Passwords and MFA', 'Reporting an incident'] }], [
				['A phishing email often…', ['Creates urgency', 'Has no links', 'Comes from IT only'], 0],
				['MFA adds…', ['A second proof of identity', 'A longer password', 'A faster login'], 0],
				['Report a suspected incident…', ['At once to IT', 'Next month', 'Only if sure'], 0]
			], 10)
		}),
		course({
			id: 't-13',
			code: `CRS-${y}-010`,
			title: 'Professional Etiquettes · Batch 2',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-professional-etiquettes',
			status: 'draft',
			mandatory: true,
			batchOf: 't-1',
			trainer: { source: 'internal', id: 'E1001' },
			content: conductContent(),
			certificateIssue: 'auto',
			shortDesc: 'What the group expects of every employee, and how to raise a concern.',
			durationHours: 1.5,
			flags: { certificate: true, feedback: true, preAssessment: false, finalAssessment: true },
			assessment: { type: 'all-lessons', questions: 20, fullMark: 100, passPct: 70, minutes: 30, maxAttempts: 3, extraAttempts: true, showAnswers: false }
		}),
		ilt({
			id: 't-14',
			code: `ILT-${y}-004`,
			title: 'Negotiation Master Class',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-negotiation-master-class',
			status: 'published',
			trainer: { source: 'internal', id: 'E1003' },
			...launched([dept('Sales')], 0, 30),
			targetAudience: 'Sales executives and officers',
			sessionCount: 3,
			sessionHours: 2,
			certified: true,
			learn: 'Preparing, anchoring, trading concessions and closing.',
			sessions: [
				{ date: daysFromToday(-30), start: '14:00', venue: 'Sales Floor, Room 2' },
				{ date: daysFromToday(-23), start: '14:00', venue: 'Sales Floor, Room 2' },
				{ date: daysFromToday(-16), start: '14:00', venue: 'Sales Floor, Room 2' }
			]
		}),
		ilt({
			id: 't-15',
			code: `ILT-${y}-005`,
			title: 'Back Pain and Its Management',
			categoryId: 'cat-common',
			subCategoryId: 'sub-physio',
			typeId: 'type-physio-back-pain-and-its-management',
			status: 'published',
			mandatory: true,
			trainer: { source: 'internal', id: 'E1002' },
			// One session already held, two to come: the calendar has past and upcoming days
			...launched([dept('Finance'), dept('HR'), dept('IT'), dept('L&D')], -10, 25),
			targetAudience: 'Office staff',
			sessionCount: 3,
			sessionHours: 2,
			certified: true,
			learn: 'CPR basics, treating cuts and burns, and when to call for help.',
			sessions: [
				{ date: daysFromToday(-6), start: '11:00', venue: 'Corporate Office, Training Room 1' },
				{ date: daysFromToday(1), start: '11:00', venue: '', mode: 'online', link: 'https://zoom.us/j/84512093377' },
				{ date: daysFromToday(9), start: '11:00', venue: 'Corporate Office, Training Room 1' }
			]
		}),
		ilt({
			id: 't-16',
			code: `ILT-${y}-006`,
			title: 'Presentation Skills',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-presentation-skills',
			status: 'published',
			trainer: { source: 'internal', id: 'E1003' },
			...launched([dept('Finance'), dept('IT'), dept('Sales')], 0, 45),
			targetAudience: 'Executives and officers',
			sessionCount: 3,
			sessionHours: 3,
			learn: 'Structuring a talk, simple slides, and handling questions.',
			sessions: [
				{ date: daysFromToday(-21), start: '14:30', venue: '', mode: 'online', link: 'https://teams.microsoft.com/l/meetup-join/presentation-skills-1' },
				{ date: daysFromToday(-14), start: '14:30', venue: '', mode: 'online', link: 'https://teams.microsoft.com/l/meetup-join/presentation-skills-2' },
				{ date: daysFromToday(-7), start: '14:30', venue: 'Corporate Office, Conference Hall' }
			]
		}),
		ilt({
			id: 't-17',
			code: `ILT-${y}-007`,
			title: 'Ergonomics Rehabilitation',
			categoryId: 'cat-common',
			subCategoryId: 'sub-physio',
			typeId: 'type-physio-ergonomics-rehabilitation',
			status: 'published',
			mandatory: true,
			trainer: { source: 'internal', id: 'E1002' },
			...launched([dept('Factory'), dept('Sales'), dept('L&D')], -25, 40),
			targetAudience: 'Factory and field staff',
			sessionCount: 3,
			sessionHours: 1,
			learn: 'This quarter\'s incidents, new rules, and the reporting line.',
			sessions: [
				{ date: daysFromToday(-20), start: '08:30', venue: 'Factory Training Hall' },
				{ date: daysFromToday(-13), start: '08:30', venue: 'Factory Training Hall' },
				{ date: daysFromToday(-6), start: '08:30', venue: 'Factory Training Hall' }
			]
		}),
		// --- More sample catalogue: published courses and live trainings spread over departments, past and upcoming ---
		course({
			id: 't-18',
			code: `CRS-${y}-007`,
			title: '5S for Productivity Improvement',
			categoryId: 'cat-functional',
			subCategoryId: 'sub-fn-factory',
			typeId: 'type-fn-factory-5s-for-productivity-improvement',
			status: 'published',
			mandatory: true,
			...launched([dept('Factory')], -5, 40),
			shortDesc: 'Choosing and using an extinguisher safely.',
			durationHours: 1,
			points: 50,
			flags: { certificate: true, feedback: false, preAssessment: false, finalAssessment: false },
			content: sampleContent('fe', [
				{ title: 'Types of fire', lessons: ['Classes A to D', 'Choosing the right extinguisher'] },
				{ title: 'Using one safely', lessons: ['The PASS method', 'When to leave instead'] }
			], [['Which extinguisher suits electrical fires?', ['CO2', 'Water', 'Foam'], 0]], 6)
		}),
		course({
			id: 't-19',
			code: `CRS-${y}-008`,
			title: 'Bangladesh Labour Law',
			categoryId: 'cat-functional',
			subCategoryId: 'sub-fn-hr',
			typeId: 'type-fn-hr-bangladesh-labour-law',
			status: 'published',
			mandatory: true,
			...launched([dept('HR'), dept('Sales')], -3, 60),
			shortDesc: 'What counts as harassment and how to report it.',
			durationHours: 1,
			points: 40,
			flags: { certificate: true, feedback: false, preAssessment: false, finalAssessment: false },
			content: sampleContent('ah', [
				{ title: 'Recognising it', lessons: ['Examples at work', 'Conduct that is not acceptable'] },
				{ title: 'Reporting it', lessons: ['Who to tell', 'What happens next'] }
			], [['Who can you report a concern to?', ['Only your manager', 'HR or the confidential line', 'Nobody'], 1]], 6)
		}),
		course({
			id: 't-20',
			code: `CRS-${y}-009`,
			title: 'PivotTables & PivotCharts for Reporting',
			categoryId: 'cat-common',
			subCategoryId: 'sub-it',
			typeId: 'type-it-pivottables-pivotcharts-for-reporting',
			status: 'published',
			...launched([dept('Finance'), dept('IT')], -8, 50),
			shortDesc: 'Build pivot reports that update themselves.',
			durationHours: 2,
			points: 100,
			flags: { certificate: false, feedback: true, preAssessment: false, finalAssessment: false },
			content: sampleContent('pv', [
				{ title: 'Building a pivot', lessons: ['Fields, rows and values', 'Grouping dates'] },
				{ title: 'Slicing the data', lessons: ['Slicers and timelines', 'Calculated fields'] }
			], [['Which area sets what the rows show?', ['Values', 'Rows area', 'Filters area'], 1]], 8)
		}),
		course({
			id: 't-21',
			code: `CRS-${y}-010`,
			title: 'Conflict Management',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-conflict-management',
			status: 'published',
			...launched([{ kind: 'category', value: 'Non-management', label: 'Non-management' }], -2, 45),
			shortDesc: 'Calm, fair steps for disagreements between colleagues.',
			durationHours: 2,
			points: 80,
			flags: { certificate: false, feedback: false, preAssessment: false, finalAssessment: false },
			content: sampleContent('cr', [
				{ title: 'Spotting conflict early', lessons: ['Signs to watch for', 'Speaking to each person'] },
				{ title: 'Finding a way forward', lessons: ['Listening without judging', 'Agreeing the next step'] }
			], [['What comes first in a conflict?', ['Pick a side', 'Listen to both people', 'Escalate'], 1]], 6)
		}),
		ilt({
			id: 't-22',
			code: `ILT-${y}-006`,
			title: 'Agile / Situational Leadership',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-agile-situational-leadership',
			status: 'published',
			trainer: { source: 'internal', id: 'E1003' },
			...launched([dept('Sales')], -2, 40),
			trainingType: 'In-house',
			targetAudience: 'Team leads',
			sessionCount: 2,
			sessionHours: 3,
			certified: true,
			learn: 'Running one-to-ones, setting goals and handling hard feedback.',
			sessions: [
				{ date: daysFromToday(3), start: '09:00', venue: 'Sales Floor, Room 2' },
				{ date: daysFromToday(10), start: '09:00', venue: '', mode: 'online', link: 'https://zoom.us/j/5550101' }
			]
		}),
		ilt({
			id: 't-23',
			code: `ILT-${y}-007`,
			title: 'Forecasting the Future: Data-Driven Financial Planning',
			categoryId: 'cat-functional',
			subCategoryId: 'sub-fn-finance',
			typeId: 'type-fn-finance-forecasting-the-future-data-driven-financial-planning',
			status: 'published',
			trainer: { source: 'internal', id: 'E1003' },
			...launched([dept('Finance')], -10, 30),
			trainingType: 'In-house',
			targetAudience: 'Finance staff',
			sessionCount: 2,
			sessionHours: 2,
			certified: false,
			learn: 'Month-end close, variance reports and what auditors ask for.',
			sessions: [
				{ date: daysFromToday(-4), start: '10:00', venue: 'Corporate Office, Training Room 1' },
				{ date: daysFromToday(6), start: '10:00', venue: '', mode: 'online', link: 'https://teams.microsoft.com/l/meetup-join/finance-refresher-2' }
			]
		}),
		ilt({
			id: 't-24',
			code: `ILT-${y}-008`,
			title: 'Flexibility and Stretching',
			categoryId: 'cat-common',
			subCategoryId: 'sub-physio',
			typeId: 'type-physio-flexibility-and-stretching',
			status: 'published',
			mandatory: true,
			...launched([dept('Factory')], -12, 20),
			trainingType: 'In-house',
			targetAudience: 'Factory operators',
			sessionCount: 1,
			sessionHours: 3,
			certified: true,
			learn: 'Posture, load checks and safe handling of pallets.',
			sessions: [{ date: daysFromToday(-9), start: '08:30', venue: 'Factory Training Hall' }]
		}),
		ilt({
			id: 't-25',
			code: `ILT-${y}-009`,
			title: 'Presentation Skills · Batch 2',
			categoryId: 'cat-common',
			subCategoryId: 'sub-soft',
			typeId: 'type-soft-presentation-skills',
			status: 'published',
			...launched([{ kind: 'category', value: 'Management', label: 'Management' }], 1, 45),
			trainingType: 'Public',
			targetAudience: 'Managers',
			sessionCount: 2,
			sessionHours: 2,
			certified: false,
			learn: 'Structuring a talk, handling questions and using slides well.',
			sessions: [
				{ date: daysFromToday(2), start: '14:00', venue: 'Board Room' },
				{ date: daysFromToday(14), start: '14:00', venue: '', mode: 'online', link: 'https://zoom.us/j/5550102' }
			]
		}),
		...mdpCourses(y)
	] as Training[]).map(forEveryone).map(withRecordings);
}
