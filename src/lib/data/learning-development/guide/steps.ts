// The demo guide's walk-through (ld-full-journey-guide): one employee's whole journey in fifteen acts, from the admin's setup to the
// employee collecting a certificate. Each step acts as a role (switched by the guide; a card says whose perspective it is), opens a
// screen (`go`), points at a `data-guide` element (`target`; none = centred) and may do something for real (`action`). A `task` step
// has the user do it themselves: the guide waits until `done` holds, and Show me does it for them. Every text is in English and
// Bangla (ld-demo-guide-bangla-motion): plain office Bangla with the loanwords offices use, MDP and TNA kept as they are.
// MAP_STEPS is the short mind map tour, on the same engine.
import {
	addBatch,
	addCourse,
	addSoftSkills,
	addQuizQuestion,
	approveAndSend,
	busiestBoard,
	courseCompleted,
	courseShell,
	fillContent,
	LESSON,
	publishLaunch,
	quizHasQuestion,
	quizTaken,
	readText,
	submitForReview,
	takeQuiz,
	watchVideo,
	approveGift,
	assignmentGraded,
	assignmentQuery,
	assignmentSubmitted,
	batched,
	certIssued,
	clearCourses,
	clearSoftSkills,
	closeCycle,
	closeToday,
	clustersOpen,
	courseAdded,
	cycleClosed,
	fillMdp,
	giftApproved,
	gradeAssignment,
	hrApproved,
	hrApproveMdp,
	nameOf,
	passFinal,
	prefillBatch,
	redeemGift,
	releaseCert,
	sentToHr,
	softAdded,
	submissionId,
	submitAssignment,
	submitMdp,
	submitted,
	type GuideCtx
} from './actions';
import type { Both, Lang } from './i18n';

export type As = 'admin' | 'employee' | 'supervisor' | 'trainer';
/** Both languages, or a function of the context for texts that name someone */
export type Text = Both | ((x: GuideCtx, lang: Lang) => string);

export interface GuideStep {
	act: number;
	as: As;
	go?: (x: GuideCtx) => string;
	target?: string;
	title: Text;
	text: Text;
	action?: { label: Text; run: (x: GuideCtx) => string | void };
	/** The user does it: `prepare` once when the step first shows, `done` checked on the data, `showMe` does it for them (an error,
	 *  or a screen to open) */
	task?: { done: (x: GuideCtx) => boolean; prepare?: (x: GuideCtx) => string | void; showMe: (x: GuideCtx) => string | void | { go: string } };
	/** A role-switch card */
	card?: true;
}

export const ACTS: Record<number, Both> = {
	1: { en: 'Welcome', bn: 'স্বাগতম' },
	2: { en: 'The overview', bn: 'ওভারভিউ' },
	3: { en: 'Set up the year', bn: 'বছরের সেটআপ' },
	4: { en: 'The employee chooses', bn: 'কর্মীর বাছাই' },
	5: { en: 'The supervisor decides', bn: 'সুপারভাইজারের সিদ্ধান্ত' },
	6: { en: 'HR approves and plans', bn: 'HR-এর অনুমোদন ও পরিকল্পনা' },
	7: { en: 'People', bn: 'মানুষ' },
	8: { en: 'A course for one person', bn: 'একজনের জন্য কোর্স' },
	9: { en: 'The trainer builds it', bn: 'প্রশিক্ষকের তৈরি' },
	10: { en: 'Review and launch', bn: 'রিভিউ ও চালু' },
	11: { en: 'Enrollment', bn: 'এনরোলমেন্ট' },
	12: { en: 'The employee learns', bn: 'কর্মীর শেখা' },
	13: { en: 'The trainer grades', bn: 'প্রশিক্ষকের মূল্যায়ন' },
	14: { en: 'The final test', bn: 'ফাইনাল টেস্ট' },
	15: { en: 'Release the certificate', bn: 'সার্টিফিকেট রিলিজ' },
	16: { en: 'Collect the certificate', bn: 'সার্টিফিকেট সংগ্রহ' },
	17: { en: 'Close the loop', bn: 'চক্র পূর্ণ' }
};

/** The perspective each step is watched from, shown on every bubble */
export const AS_LABEL: Record<As, Both> = {
	admin: { en: 'Admin', bn: 'অ্যাডমিন' },
	employee: { en: 'Employee', bn: 'কর্মী' },
	supervisor: { en: 'Supervisor', bn: 'সুপারভাইজার' },
	trainer: { en: 'Trainer', bn: 'প্রশিক্ষক' }
};

export const textOf = (t: Text, x: GuideCtx, lang: Lang) => (typeof t === 'function' ? t(x, lang) : t[lang]);
const L = '/learning-development';
const tna = (x: GuideCtx, q: string) => `${L}/tna?cycle=${x.cycleId}&${q}`;
const course = (x: GuideCtx, q = '') => `${L}/learn/courses/${x.courseId ?? ''}${q}`;
const emp = (x: GuideCtx) => nameOf(x.employeeId);
const sup = (x: GuideCtx) => nameOf(x.supervisorId);
const trn = (x: GuideCtx) => nameOf(x.trainerId);

export const STEPS: GuideStep[] = [
	// 1. Welcome
	{
		act: 1,
		as: 'admin',
		go: () => `${L}/overview`,
		title: { en: 'Welcome to the L&D journey', bn: 'L&D যাত্রায় স্বাগতম' },
		text: (x, l) =>
			l === 'bn'
				? `কয়েক মিনিটে আপনি একজন কর্মীর (${emp(x)}) পুরো শেখার যাত্রা দেখবেন: HR বছর সেট আপ করে, কর্মী ট্রেনিং বেছে নেন, সুপারভাইজার সিদ্ধান্ত দেন, L&D কোর্স তৈরি করে, প্রশিক্ষক মূল্যায়ন করেন, আর শেষে কর্মী সার্টিফিকেট সংগ্রহ করেন। গাইড নিজে থেকেই ভূমিকা বদলায় এবং প্রতিবার জানিয়ে দেয় এখন কার দৃষ্টিতে দেখছেন। শেষ হলে স্যাম্পল ডেটা আগের অবস্থায় ফিরে যাবে।`
				: `In a few minutes you will follow one employee, ${emp(x)}, through the whole learning journey: HR sets up the year, the employee chooses trainings, the supervisor decides, L&D builds a course, the trainer grades, and the employee collects a certificate. The guide switches roles for you and always says whose perspective you are watching from. When it ends, the sample data is reset.`
	},
	{
		act: 1,
		as: 'admin',
		target: 'menu-overview',
		title: { en: 'Three parts of L&D', bn: 'L&D-এর তিনটি অংশ' },
		text: {
			en: 'The menu has three parts: Learn is for every employee, Teach is for trainers, and Manage is for L&D and HR. You start in Manage, as the admin. Use the act list at the top of this bubble to jump to any part of the journey.',
			bn: 'মেনুর তিনটি অংশ: Learn সব কর্মীর জন্য, Teach প্রশিক্ষকদের জন্য, আর Manage L&D ও HR-এর জন্য। আপনি শুরু করছেন Manage-এ, অ্যাডমিন হিসেবে। যাত্রার যেকোনো অংশে যেতে এই বাবলের ওপরের অ্যাক্ট তালিকা ব্যবহার করুন।'
		}
	},
	// 2. The overview
	{
		act: 2,
		as: 'admin',
		go: () => `${L}/overview`,
		target: 'page-hero',
		title: { en: 'Learning at a glance', bn: 'এক নজরে শেখা' },
		text: {
			en: 'The Learning Overview is the admin’s home: enrollments, completion, average progress, pass rate and overdue learners, each with its 12-month trend.',
			bn: 'Learning Overview অ্যাডমিনের হোম: এনরোলমেন্ট, সম্পন্ন, গড় অগ্রগতি, পাসের হার ও সময় পেরোনো শিক্ষার্থী, প্রতিটির ১২ মাসের প্রবণতাসহ।'
		}
	},
	{
		act: 2,
		as: 'admin',
		target: 'ov-activity',
		title: { en: 'Learning activity', bn: 'শেখার কার্যক্রম' },
		text: {
			en: 'Courses started and completed each month. Watch this line rise as the year’s trainings are delivered.',
			bn: 'প্রতি মাসে কতগুলো কোর্স শুরু ও সম্পন্ন হলো। বছরের ট্রেনিং চলার সাথে এই রেখা ওপরে ওঠে।'
		}
	},
	{
		act: 2,
		as: 'admin',
		target: 'ov-donut',
		title: { en: 'Where everyone stands', bn: 'কে কোথায় আছেন' },
		text: {
			en: 'Every enrollment by status, with learners, average progress, pass rate and overdue underneath. Click a part of the ring to see those people.',
			bn: 'অবস্থা অনুযায়ী প্রতিটি এনরোলমেন্ট, নিচে শিক্ষার্থী, গড় অগ্রগতি, পাসের হার ও সময় পেরোনো সংখ্যা। ঐ মানুষদের দেখতে রিংয়ের যেকোনো অংশে ক্লিক করুন।'
		}
	},
	{
		act: 2,
		as: 'admin',
		target: 'ov-actions',
		title: { en: 'Needs action', bn: 'যা করা দরকার' },
		text: {
			en: 'Overdue learners, trainings behind schedule or failing, and trainings waiting for review. Each row opens the place to fix it.',
			bn: 'সময় পেরোনো শিক্ষার্থী, পিছিয়ে থাকা বা ফেল করা ট্রেনিং, আর রিভিউয়ের অপেক্ষায় থাকা ট্রেনিং। প্রতিটি সারি ঠিক করার জায়গাটি খুলে দেয়।'
		}
	},
	// 3. HR sets up the year (TNA)
	{
		act: 3,
		as: 'admin',
		go: () => `${L}/tna?view=level`,
		target: 'menu-tna',
		title: { en: 'One home for TNA', bn: 'TNA-এর এক ঠিকানা' },
		text: {
			en: 'Everything about the Training Needs Analysis lives here: the master data and every cycle, from setup to delivery.',
			bn: 'Training Needs Analysis-এর সবকিছু এখানে: মাস্টার ডেটা আর প্রতিটি সাইকেল, সেটআপ থেকে ডেলিভারি পর্যন্ত।'
		}
	},
	{
		act: 3,
		as: 'admin',
		target: 'tna-sections',
		title: { en: 'Master data is setup', bn: 'মাস্টার ডেটা হলো সেটআপ' },
		text: {
			en: 'The page opens on the cycles, the yearly runs; one is open to employees at a time. Master data is set once and used by every cycle: it sits behind the gear icon, and the back arrow returns to the cycles.',
			bn: 'পেজটি খোলে সাইকেল দিয়ে, অর্থাৎ প্রতি বছরের রান; একসাথে একটিই কর্মীদের জন্য খোলা থাকে। মাস্টার ডেটা একবার সেট করা হয়, প্রতিটি সাইকেলে কাজে লাগে: এটি গিয়ার আইকনের পেছনে থাকে, আর পেছনের তীর দিয়ে সাইকেলে ফেরা যায়।'
		}
	},
	{
		act: 3,
		as: 'admin',
		target: 'tna-content',
		title: { en: 'Levels', bn: 'লেভেল' },
		text: {
			en: 'Each designation has a level: Top, Mid or Junior. The level decides which Common trainings a person may choose.',
			bn: 'প্রতিটি পদবির একটি লেভেল আছে: Top, Mid বা Junior। লেভেলই ঠিক করে একজন কোন Common ট্রেনিং বেছে নিতে পারবেন।'
		}
	},
	{
		act: 3,
		as: 'admin',
		go: () => `${L}/tna?view=level`,
		target: 'master-views',
		title: { en: 'Your turn: open Clusters', bn: 'আপনার পালা: Clusters খুলুন' },
		text: {
			en: 'These tabs are the master data. Click Clusters to see how departments are grouped.',
			bn: 'এই ট্যাবগুলোই মাস্টার ডেটা। বিভাগগুলো কীভাবে ভাগ করা হয় দেখতে Clusters-এ ক্লিক করুন।'
		},
		task: { done: clustersOpen, showMe: () => ({ go: `${L}/tna?view=cluster` }) }
	},
	{
		act: 3,
		as: 'admin',
		go: () => `${L}/tna?view=cluster`,
		target: 'tna-content',
		title: { en: 'Clusters', bn: 'ক্লাস্টার' },
		text: {
			en: 'Departments are grouped into clusters by rules. The cluster decides which Functional trainings a person sees.',
			bn: 'নিয়মের মাধ্যমে বিভাগগুলো ক্লাস্টারে ভাগ হয়। ক্লাস্টারই ঠিক করে একজন কোন Functional ট্রেনিং দেখবেন।'
		}
	},
	{
		act: 3,
		as: 'admin',
		go: () => `${L}/tna?view=lister`,
		target: 'tna-content',
		title: { en: 'The catalogue', bn: 'ক্যাটালগ' },
		text: {
			en: 'The course and training lister is the catalogue. A cycle offers its courses, by level and cluster, when it is published.',
			bn: 'কোর্স ও ট্রেনিং লিস্টারই ক্যাটালগ। সাইকেল প্রকাশ হলে এর কোর্সগুলো লেভেল ও ক্লাস্টার অনুযায়ী অফার করা হয়।'
		}
	},
	{
		act: 3,
		as: 'admin',
		go: () => `${L}/tna?view=lister&import=sample`,
		target: 'master-import',
		title: { en: 'Import the Master Sheet', bn: 'মাস্টার শিট ইমপোর্ট' },
		text: {
			en: 'Each year HR loads the Training Offering & Designation Master Sheet: designations, Common and Functional trainings. Before anything changes it shows what is new, changed or removed, designations without a level, and departments no cluster covers. Applying it sets the catalogue for the next cycle; earlier cycles keep theirs. Here it is only previewed.',
			bn: 'প্রতি বছর HR ট্রেনিং অফারিং ও পদবির মাস্টার শিট তোলে: পদবি, Common ও Functional ট্রেনিং। কিছু বদলানোর আগেই দেখায় কী নতুন, কী বদলেছে বা বাদ গেছে, কোন পদবির লেভেল নেই, আর কোন বিভাগ কোনো ক্লাস্টারে নেই। প্রয়োগ করলে পরের সাইকেলের ক্যাটালগ ঠিক হয়; আগের সাইকেলগুলো নিজেদেরটাই রাখে। এখানে শুধু প্রিভিউ দেখানো হচ্ছে।'
		}
	},
	{
		act: 3,
		as: 'admin',
		go: (x) => tna(x, 'view=setup'),
		target: 'tna-cycle',
		title: { en: 'This year’s cycle', bn: 'এ বছরের সাইকেল' },
		text: {
			en: 'Pick a cycle here, or start a new one. The sample cycle is already published, so employees can fill their MDPs now.',
			bn: 'এখান থেকে সাইকেল বেছে নিন, বা নতুন একটি শুরু করুন। স্যাম্পল সাইকেলটি আগেই প্রকাশিত, তাই কর্মীরা এখনই MDP পূরণ করতে পারেন।'
		}
	},
	{
		act: 3,
		as: 'admin',
		target: 'tna-stages',
		title: { en: 'Four stages', bn: 'চারটি পর্যায়' },
		text: {
			en: 'Every cycle runs Setup, then Collect, then Plan, then Deliver. A stage the cycle has not reached is locked and says what opens it.',
			bn: 'প্রতিটি সাইকেল চলে Setup, তারপর Collect, তারপর Plan, তারপর Deliver পর্যায়ে। যে পর্যায়ে সাইকেল এখনো পৌঁছায়নি সেটি লক থাকে, আর কীভাবে খুলবে তা বলে দেয়।'
		}
	},
	{
		act: 3,
		as: 'admin',
		target: 'tna-precheck',
		title: { en: 'Check before you publish', bn: 'প্রকাশের আগে যাচাই' },
		text: {
			en: 'The pre-check reads the employee master live: people without a level, a cluster or a supervisor, and categories with too little to choose from.',
			bn: 'প্রি-চেক কর্মী তালিকা সরাসরি যাচাই করে: যাদের লেভেল, ক্লাস্টার বা সুপারভাইজার নেই, আর যে ক্যাটাগরিতে বেছে নেওয়ার মতো যথেষ্ট কোর্স নেই।'
		}
	},
	{
		act: 3,
		as: 'admin',
		target: 'cycle-dates',
		title: { en: 'Dates and rules', bn: 'তারিখ ও নিয়ম' },
		text: {
			en: 'The cycle’s open and close dates, and how many trainings each person picks per category. Publishing snapshots the catalogue for the year.',
			bn: 'সাইকেলের খোলা ও বন্ধের তারিখ, আর প্রতি ক্যাটাগরিতে একজন কয়টি ট্রেনিং বাছবেন। প্রকাশ করলে বছরের জন্য ক্যাটালগের একটি কপি রাখা হয়।'
		}
	},
	// 4. The employee chooses (MDP)
	{
		act: 4,
		as: 'employee',
		go: () => `${L}/learn`,
		target: 'tna-banner',
		title: { en: 'The cycle is open', bn: 'সাইকেল খোলা' },
		text: {
			en: 'While the cycle is open and their MDP isn’t submitted, every Learn page shows this banner. In the last week it turns amber and counts down: 7, 3 and 1 days left.',
			bn: 'সাইকেল খোলা থাকাকালে এবং MDP জমা না হওয়া পর্যন্ত প্রতিটি Learn পেজে এই ব্যানার দেখায়। শেষ সপ্তাহে এটি হলুদ হয়ে দিন গোনে: ৭, ৩ ও ১ দিন বাকি।'
		}
	},
	{
		act: 4,
		as: 'employee',
		go: () => `${L}/learn/mdp`,
		target: 'mdp-list',
		title: { en: 'Your MDP at a glance', bn: 'এক নজরে আপনার MDP' },
		text: {
			en: 'The MDP page opens on Mine. The top strip shows the cycle, the status and the days left, with Start MDP or Continue. Below it, each skill shows how many trainings are chosen against the allowed range, and “pick N more” while one is short. Open a row to edit.',
			bn: 'MDP পেজ Mine ট্যাবে খোলে। ওপরের স্ট্রিপে সাইকেল, অবস্থা ও বাকি দিন দেখায়, সাথে Start MDP বা Continue। তার নিচে প্রতিটি স্কিলে অনুমোদিত সীমার বিপরীতে কয়টি ট্রেনিং বাছা হয়েছে, আর কম থাকলে “pick N more” দেখায়। বদলাতে একটি সারি খুলুন।'
		}
	},
	{
		act: 4,
		as: 'employee',
		go: (x) => `${L}/learn/mdp?case=${x.mdpId}`,
		target: 'mdp-status',
		title: (x, l) => (l === 'bn' ? `${emp(x)}-এর MDP` : `${emp(x)}’s MDP`),
		text: {
			en: 'The profile is filled from the employee master: designation, level, department, cluster, date of birth, joining date, current position and supervisor, with their email and mobile. Official email and mobile come pre-filled; the employee only adds a qualification.',
			bn: 'প্রোফাইল কর্মী তালিকা থেকে নিজে থেকেই পূরণ হয়: পদবি, লেভেল, বিভাগ, ক্লাস্টার, জন্মতারিখ, যোগদানের তারিখ, বর্তমান পদ এবং সুপারভাইজার, তাঁর ইমেইল ও মোবাইলসহ। অফিসিয়াল ইমেইল ও মোবাইল আগেই পূরণ করা থাকে; কর্মী শুধু শিক্ষাগত যোগ্যতা লেখেন।'
		}
	},
	{
		act: 4,
		as: 'employee',
		target: 'mdp-lines',
		title: { en: 'Your turn: add a Soft Skills training', bn: 'আপনার পালা: একটি Soft Skills ট্রেনিং যোগ করুন' },
		text: {
			en: 'Trainings are on the left, by skill, each with its minimum and maximum. Only trainings offered to this level and cluster appear; ones done in the last five years are greyed out. Search under Soft Skills and pick any training.',
			bn: 'বাঁ দিকে স্কিল অনুযায়ী ট্রেনিং, প্রতিটির সর্বনিম্ন ও সর্বোচ্চ সংখ্যাসহ। শুধু এই লেভেল ও ক্লাস্টারের জন্য অফার করা ট্রেনিংই দেখা যায়; গত পাঁচ বছরে করা ট্রেনিং ধূসর থাকে। Soft Skills-এর নিচে খুঁজে যেকোনো একটি ট্রেনিং বেছে নিন।'
		},
		task: { prepare: clearSoftSkills, done: softAdded, showMe: addSoftSkills }
	},
	{
		act: 4,
		as: 'employee',
		target: 'mdp-lines',
		title: { en: 'Your turn: add a course', bn: 'আপনার পালা: একটি কোর্স যোগ করুন' },
		text: {
			en: 'E-learning courses are on the right, by the same skills. They are optional, up to two per skill; once HR approves the MDP the employee is enrolled in each. Pick any course.',
			bn: 'ডান দিকে একই স্কিল অনুযায়ী ই-লার্নিং কোর্স। এগুলো ঐচ্ছিক, প্রতি স্কিলে সর্বোচ্চ দুটি; HR MDP অনুমোদন দিলে কর্মী প্রতিটিতে এনরোলড হন। যেকোনো একটি কোর্স বেছে নিন।'
		},
		task: { prepare: clearCourses, done: courseAdded, showMe: addCourse }
	},
	{
		act: 4,
		as: 'employee',
		target: 'mdp-submit',
		title: { en: 'Your turn: confirm and submit', bn: 'আপনার পালা: নিশ্চিত করে জমা দিন' },
		text: {
			en: 'The guide filled the other categories and the contact details. Tick “I confirm this MDP is correct and complete”: signed in, that tick is the digital acknowledgment, recorded with name and time. Then press Submit; every rule is checked and the MDP goes to the supervisor.',
			bn: 'অন্য ক্যাটাগরি আর যোগাযোগের তথ্য গাইড পূরণ করেছে। “I confirm this MDP is correct and complete”-এ টিক দিন: লগইন করা অবস্থায় এই টিকই ডিজিটাল স্বীকৃতি, নাম ও সময়সহ সংরক্ষিত হয়। তারপর Submit চাপুন; সব নিয়ম যাচাই হয়ে MDP সুপারভাইজারের কাছে যায়।'
		},
		task: { prepare: fillMdp, done: submitted, showMe: submitMdp }
	},
	{
		act: 4,
		as: 'employee',
		target: 'mdp-status',
		title: { en: 'Waiting for the supervisor', bn: 'সুপারভাইজারের অপেক্ষায়' },
		text: {
			en: 'The MDP is now Pending Supervisor. The employee can take it back to edit until the supervisor acts.',
			bn: 'MDP এখন Pending Supervisor অবস্থায়। সুপারভাইজার কিছু করার আগ পর্যন্ত কর্মী এটি ফিরিয়ে নিয়ে বদলাতে পারেন।'
		}
	},
	// 5. The supervisor decides
	{
		act: 5,
		as: 'supervisor',
		go: () => `${L}/learn/mdp?tab=team`,
		target: 'team-waiting',
		title: { en: 'The Team tab', bn: 'টিম ট্যাব' },
		text: {
			en: 'On the MDP page, the Team tab lists MDPs waiting for this supervisor, oldest first. After 3 working days a reminder shows; after 5 the MDP goes to the head of department.',
			bn: 'MDP পেজের টিম ট্যাবে এই সুপারভাইজারের অপেক্ষায় থাকা MDP, পুরোনোগুলো আগে। ৩ কর্মদিবস পর রিমাইন্ডার দেখায়; ৫ দিন পর MDP বিভাগীয় প্রধানের কাছে চলে যায়।'
		}
	},
	{
		act: 5,
		as: 'supervisor',
		go: (x) => `${L}/learn/mdp?case=${x.mdpId}`,
		target: 'review-mdp',
		title: { en: 'Your turn: decide and send to HR', bn: 'আপনার পালা: সিদ্ধান্ত দিয়ে HR-এ পাঠান' },
		text: {
			en: 'A supervisor approves or rejects each training with a reason, and can replace one or add another. Press Approve on each training, then Send to HR at the bottom.',
			bn: 'সুপারভাইজার প্রতিটি ট্রেনিং কারণসহ অনুমোদন বা বাতিল করেন, চাইলে কোনোটি বদলে দিতে বা নতুন যোগ করতে পারেন। প্রতিটি ট্রেনিংয়ে Approve চাপুন, তারপর নিচে Send to HR।'
		},
		task: { done: sentToHr, showMe: approveAndSend }
	},
	{
		act: 5,
		as: 'employee',
		go: () => `${L}/learn/mdp`,
		target: 'decision-notice',
		title: { en: 'The employee is told', bn: 'কর্মীকে জানানো হয়' },
		text: {
			en: 'On the MDP page, under Mine, a box says what the supervisor decided: how many trainings were approved or rejected, or that the MDP was returned with a comment. It clears once they open the MDP.',
			bn: 'MDP পেজের Mine ট্যাবে একটি বক্সে সুপারভাইজারের সিদ্ধান্ত দেখায়: কতটি ট্রেনিং অনুমোদিত বা বাতিল হলো, অথবা মন্তব্যসহ MDP ফেরত এসেছে কি না। MDP খুললে এটি মুছে যায়।'
		}
	},
	// 6. HR approves, closes and plans
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, 'view=mdps'),
		target: 'mdps-filters',
		title: { en: 'Every MDP, filtered', bn: 'সব MDP, ফিল্টারসহ' },
		text: {
			en: 'One row per eligible employee. Filter by business, department, cluster, level, status (including Escalated: waiting past the supervisor deadline), category, training and supervisor; the MDP count follows.',
			bn: 'প্রতিটি যোগ্য কর্মীর জন্য একটি সারি। ব্যবসা, বিভাগ, ক্লাস্টার, লেভেল, অবস্থা (Escalated সহ: সুপারভাইজারের সময়সীমা পেরিয়ে অপেক্ষমাণ), ক্যাটাগরি, ট্রেনিং ও সুপারভাইজার দিয়ে ফিল্টার করুন; MDP সংখ্যাও সাথে বদলায়।'
		}
	},
	{
		act: 6,
		as: 'admin',
		target: 'mdps-exports',
		title: { en: 'Exports', bn: 'এক্সপোর্ট' },
		text: {
			en: 'Export-1 is one row per employee with their trainings by category; Export-2 is one row per training with who approved it and when. Reload picks up changes made elsewhere.',
			bn: 'Export-1-এ প্রতি কর্মীর একটি সারি, ক্যাটাগরি অনুযায়ী তাঁর ট্রেনিংসহ; Export-2-এ প্রতি ট্রেনিংয়ের একটি সারি, কে কখন অনুমোদন দিলেন তাসহ। Reload অন্য জায়গার পরিবর্তন তুলে আনে।'
		}
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, 'view=dashboard'),
		target: 'data-exceptions',
		title: { en: 'Data exceptions', bn: 'ডেটার ব্যতিক্রম' },
		text: {
			en: 'Designations without a level, people without a supervisor, and supervisors typed by hand that HR should verify.',
			bn: 'লেভেলহীন পদবি, সুপারভাইজারহীন কর্মী, এবং হাতে লেখা সুপারভাইজার যা HR-এর যাচাই করা উচিত।'
		}
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, 'view=review'),
		target: 'hr-queue',
		title: { en: 'HR review', bn: 'HR রিভিউ' },
		text: {
			en: 'MDPs the supervisors sent, and any escalated ones. HR confirms or defers each training and maps Additional requests to the catalogue.',
			bn: 'সুপারভাইজারদের পাঠানো এবং এসকেলেট হওয়া MDP। HR প্রতিটি ট্রেনিং নিশ্চিত বা স্থগিত করে, আর Additional অনুরোধগুলো ক্যাটালগের সাথে মেলায়।'
		}
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, `view=review&mdp=${x.mdpId}`),
		target: 'hr-mdp',
		title: { en: 'Your turn: approve the MDP', bn: 'আপনার পালা: MDP অনুমোদন করুন' },
		text: {
			en: 'Press Approve on each training (an Additional one: New course), then Approve MDP at the bottom. That locks the MDP, makes it printable, enrolls the employee in their courses, and its trainings become demand for planning.',
			bn: 'প্রতিটি ট্রেনিংয়ে Approve চাপুন (Additional হলে New course), তারপর নিচে Approve MDP। এতে MDP লক হয়, প্রিন্ট করা যায়, কর্মী তাঁর কোর্সগুলোতে এনরোলড হন, আর ট্রেনিংগুলো পরিকল্পনার চাহিদা হয়ে যায়।'
		},
		task: { done: hrApproved, showMe: hrApproveMdp }
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => `${L}/learn/mdp/print?id=${x.mdpId}`,
		target: 'print-sheet',
		title: { en: 'The printable MDP', bn: 'প্রিন্টযোগ্য MDP' },
		text: {
			en: 'The approved MDP prints on A4: the employee and supervisor as recorded, every approved training with its status, and three digital acknowledgments: the employee on submit, the supervisor sending it to HR, and HR approving it.',
			bn: 'অনুমোদিত MDP A4-এ প্রিন্ট হয়: জমার সময়ের কর্মী ও সুপারভাইজারের তথ্য, প্রতিটি অনুমোদিত ট্রেনিং তার অবস্থাসহ, আর তিনটি ডিজিটাল স্বীকৃতি: জমা দেওয়ার সময় কর্মীর, HR-এ পাঠানোর সময় সুপারভাইজারের, এবং অনুমোদনের সময় HR-এর।'
		}
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, 'view=setup'),
		target: 'cycle-close',
		title: { en: 'Your turn: close the cycle', bn: 'আপনার পালা: সাইকেল বন্ধ করুন' },
		text: {
			en: 'When the window ends and HR review is done, HR closes the cycle; that freezes the demand and unlocks planning. The guide moved the close date to today. Press Close cycle, then Yes, close.',
			bn: 'সময় শেষ হলে এবং HR রিভিউ সম্পন্ন হলে HR সাইকেল বন্ধ করে; এতে চাহিদা চূড়ান্ত হয় এবং পরিকল্পনা খুলে যায়। গাইড বন্ধের তারিখ আজকে এনেছে। Close cycle চাপুন, তারপর Yes, close।'
		},
		task: { prepare: closeToday, done: cycleClosed, showMe: closeCycle }
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, 'view=calendar'),
		target: 'calendar-budget',
		title: { en: 'The budget', bn: 'বাজেট' },
		text: {
			en: 'Set the year’s training budget, split by category if you like. Committed spend grows as batches are planned, and anything over is flagged.',
			bn: 'বছরের ট্রেনিং বাজেট ঠিক করুন, চাইলে ক্যাটাগরি অনুযায়ী ভাগ করে। ব্যাচ পরিকল্পনার সাথে সাথে খরচের প্রতিশ্রুতি বাড়ে, আর বাজেট ছাড়ালে তা চিহ্নিত হয়।'
		}
	},
	{
		act: 6,
		as: 'admin',
		target: 'calendar-grid',
		title: { en: 'The year at a glance', bn: 'এক নজরে পুরো বছর' },
		text: {
			en: 'Courses by month from September to June: each month’s batches, what is still to place, and month totals. Empty months stand out.',
			bn: 'সেপ্টেম্বর থেকে জুন, মাস অনুযায়ী কোর্স: প্রতি মাসের ব্যাচ, কত জন এখনো বাকি, আর মাসের মোট। ফাঁকা মাসগুলো আলাদা করে চোখে পড়ে।'
		}
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, 'view=plan'),
		target: 'plan-courses',
		title: { en: 'Your turn: add a batch', bn: 'আপনার পালা: একটি ব্যাচ যোগ করুন' },
		text: (x, l) =>
			l === 'bn'
				? `অনুমোদিত চাহিদাসহ প্রতিটি কোর্স, আর কত জনকে এখনো ব্যাচে রাখা বাকি। ${emp(x)}-এর কোর্সটি খুলুন, + Batch চাপুন, তারপর Add batch; গাইড ফর্মের তারিখ, প্রশিক্ষক ও ভেন্যু পূরণ করে রেখেছে। ব্যাচ অগ্রাধিকার অনুযায়ী পূরণ হয় (সুপারভাইজারের যোগ করা, তারপর HR, তারপর কর্মীর নিজের, তারপর আগে জমা), বাকিরা অপেক্ষমাণ তালিকায় যান।`
				: `Each course with approved demand, and how much is still to place. Open ${emp(x)}’s course, press + Batch, then Add batch; the guide filled in the form’s dates, trainer and venue. A batch fills by priority (supervisor-added, then HR, then the employee’s own, then earliest submit) and puts the rest on a waitlist.`,
		task: { prepare: prefillBatch, done: batched, showMe: addBatch }
	},
	{
		act: 6,
		as: 'admin',
		go: (x) => tna(x, `view=plan&course=${encodeURIComponent(x.courseKey ?? '')}`),
		target: 'plan-batch',
		title: { en: 'The batch', bn: 'ব্যাচ' },
		text: {
			en: 'Its dates, delivery, trainer and venue, people placed and cost. Below the minimum size it could be merged, run online or deferred. L&D then creates the live training for it the same way; this guide follows the employee’s e-learning course instead.',
			bn: 'এর তারিখ, ধরন, প্রশিক্ষক ও ভেন্যু, কত জন আছেন আর খরচ। সর্বনিম্ন সংখ্যার কম হলে একত্র করা, অনলাইনে চালানো বা পিছিয়ে দেওয়া যায়। এরপর L&D একইভাবে এর লাইভ ট্রেনিং তৈরি করে; এই গাইড বরং কর্মীর ই-লার্নিং কোর্সটি অনুসরণ করবে।'
		},
	},
	// 7. People
	{
		act: 7,
		as: 'admin',
		go: () => `${L}/people`,
		target: 'people-list',
		title: { en: 'Every learner', bn: 'সব শিক্ষার্থী' },
		text: {
			en: 'People lists every employee with their courses, progress and anything overdue. Search or filter by department, then open a person.',
			bn: 'People-এ প্রতিটি কর্মী, তাঁদের কোর্স, অগ্রগতি ও সময় পেরোনো কাজসহ। খুঁজুন বা বিভাগ দিয়ে ফিল্টার করুন, তারপর একজনকে খুলুন।'
		}
	},
	{
		act: 7,
		as: 'admin',
		go: (x) => `${L}/people/${x.employeeId}`,
		target: 'learner-profile',
		title: (x, l) => (l === 'bn' ? `${emp(x)}-এর প্রোফাইল` : `${emp(x)}’s profile`),
		text: {
			en: 'One page per learner: their courses and trainings with progress, scores, certificates and their MDP. L&D sees here what someone still needs.',
			bn: 'প্রতি শিক্ষার্থীর একটি পেজ: অগ্রগতিসহ কোর্স ও ট্রেনিং, স্কোর, সার্টিফিকেট আর তাঁর MDP। কারও আর কী দরকার তা L&D এখানেই দেখে।'
		}
	},
	// 8. Course from blank, for one person
	{
		act: 8,
		as: 'admin',
		go: () => `${L}/create-plan-training`,
		target: 'page-main',
		title: { en: 'Courses & Trainings', bn: 'কোর্স ও ট্রেনিং' },
		text: {
			en: 'Every e-learning course and live training, by status. New course starts one from blank.',
			bn: 'স্ট্যাটাস অনুযায়ী সব ই-লার্নিং কোর্স ও লাইভ ট্রেনিং। New course দিয়ে একদম নতুন একটি শুরু হয়।'
		}
	},
	{
		act: 8,
		as: 'admin',
		title: { en: 'A course for one person', bn: 'একজনের জন্য একটি কোর্স' },
		text: (x, l) =>
			l === 'bn'
				? `সব কোর্স MDP বা TNA থেকে আসে না। ${emp(x)}-এর এখনই পিভট টেবিল শেখা দরকার, তাই L&D শুধু তাঁর জন্য একটি কোর্স বানাবে, সাইকেলের বাইরে। গাইড ফাঁকা ড্রাফট তৈরি করবে: প্রশিক্ষক ${trn(x)}, রিভিউয়ের পর সার্টিফিকেট, ফাইনাল টেস্টসহ।`
				: `Not every course comes from the MDP or TNA. ${emp(x)} needs pivot tables now, so L&D makes a course just for them, outside the cycle. The guide starts a blank draft: taught by ${trn(x)}, certificates after review, with a final test.`,
		action: { label: { en: 'Start the course', bn: 'কোর্স শুরু করুন' }, run: courseShell }
	},
	{
		act: 8,
		as: 'admin',
		go: (x) => `${L}/create-plan-training/create?edit=${x.courseId}`,
		target: 'cert-issue',
		title: { en: 'The course details', bn: 'কোর্সের বিবরণ' },
		text: {
			en: 'Title, category, description, duration and points. Issue after review means a completion waits in the Certificates queue until L&D releases it.',
			bn: 'শিরোনাম, ক্যাটাগরি, বিবরণ, সময়কাল ও পয়েন্ট। Issue after review মানে সম্পন্ন হলে সার্টিফিকেট Certificates কিউতে অপেক্ষা করে, L&D রিলিজ না করা পর্যন্ত।'
		}
	},
	{
		act: 8,
		as: 'admin',
		go: (x) => `${L}/create-plan-training/create?edit=${x.courseId}&step=people`,
		target: 'editor-people',
		title: { en: 'Just one person', bn: 'শুধু একজন' },
		text: (x, l) =>
			l === 'bn'
				? `People ধাপে পুরো বিভাগ, চাকরির ধরন, CSV তালিকা বা একজন মানুষকে বাছা যায়। এখানে শুধু ${emp(x)}: কোর্সটি একজনের জন্য, MDP বা TNA ছাড়াই।`
				: `The People step picks whole departments, employment types, a CSV list, or a single person. Here it is only ${emp(x)}: a course for one person, with no MDP or TNA behind it.`
	},
	// 9. The trainer builds the content
	{
		act: 9,
		as: 'trainer',
		go: (x) => `${L}/create-plan-training/create?edit=${x.courseId}&step=content`,
		target: 'editor-body',
		title: { en: 'An empty course', bn: 'একটি ফাঁকা কোর্স' },
		text: {
			en: 'The trainer opens the course L&D gave them. Content is where modules and lessons are built; it saves as it changes.',
			bn: 'L&D যে কোর্স দিয়েছে প্রশিক্ষক সেটি খোলেন। Content-এ মডিউল ও পাঠ তৈরি হয়; বদলের সাথে সাথেই সেভ হয়।'
		}
	},
	{
		act: 9,
		as: 'trainer',
		target: 'editor-body',
		title: { en: 'Modules and lessons', bn: 'মডিউল ও পাঠ' },
		text: {
			en: 'The guide adds a module with four lessons: a video to watch, a text to read, a quiz, and an assignment with a cheat sheet attached. Each lesson opens in its own editor: type, content, attachments, and whether it must be passed.',
			bn: 'গাইড চারটি পাঠসহ একটি মডিউল যোগ করবে: দেখার ভিডিও, পড়ার টেক্সট, একটি কুইজ, আর একটি চিট শিট যুক্ত অ্যাসাইনমেন্ট। প্রতিটি পাঠ নিজের এডিটরে খোলে: ধরন, কনটেন্ট, সংযুক্তি, আর পাস করা বাধ্যতামূলক কি না।'
		},
		action: { label: { en: 'Add the lessons', bn: 'পাঠ যোগ করুন' }, run: fillContent }
	},
	{
		act: 9,
		as: 'trainer',
		target: 'editor-body',
		title: { en: 'Your turn: write a quiz question', bn: 'আপনার পালা: একটি কুইজ প্রশ্ন লিখুন' },
		text: {
			en: 'The quiz lesson has no questions yet. Open “Check: pivot tables”, add a question with its options, tick the right one, and save.',
			bn: 'কুইজ পাঠে এখনো কোনো প্রশ্ন নেই। “Check: pivot tables” খুলুন, অপশনসহ একটি প্রশ্ন যোগ করুন, সঠিকটিতে টিক দিন, তারপর সেভ করুন।'
		},
		task: { done: quizHasQuestion, showMe: addQuizQuestion }
	},
	{
		act: 9,
		as: 'trainer',
		go: (x) => `${L}/create-plan-training/create?edit=${x.courseId}&step=final`,
		target: 'editor-body',
		title: { en: 'The final test', bn: 'ফাইনাল টেস্ট' },
		text: {
			en: 'A question bank, how many questions each attempt draws, the pass mark, the time limit and the number of attempts. Passing it completes the course.',
			bn: 'প্রশ্নব্যাংক, প্রতিবার কয়টি প্রশ্ন আসবে, পাস নম্বর, সময়সীমা এবং কয়বার দেওয়া যাবে। এটি পাস করলেই কোর্স সম্পন্ন হয়।'
		}
	},
	{
		act: 9,
		as: 'trainer',
		go: (x) => `${L}/create-plan-training/create?edit=${x.courseId}&step=launch`,
		target: 'editor-finish',
		title: { en: 'Submit for review', bn: 'রিভিউয়ের জন্য জমা' },
		text: {
			en: 'A trainer cannot publish. Submit for review hands the course to L&D, who checks it and launches it.',
			bn: 'প্রশিক্ষক প্রকাশ করতে পারেন না। Submit for review দিলে কোর্সটি L&D-এর কাছে যায়, যারা যাচাই করে চালু করে।'
		},
		action: { label: { en: 'Submit for review', bn: 'রিভিউয়ে জমা দিন' }, run: submitForReview }
	},
	// 10. Review and launch
	{
		act: 10,
		as: 'admin',
		go: (x) => `${L}/create-plan-training?training=${x.courseId}`,
		target: 'page-main',
		title: { en: 'Waiting for review', bn: 'রিভিউয়ের অপেক্ষায়' },
		text: {
			en: 'The course shows Pending review, with its content and history. Needs action on the overview lists it too.',
			bn: 'কোর্সটি Pending review দেখাচ্ছে, কনটেন্ট ও ইতিহাসসহ। ওভারভিউর Needs action-এও এটি থাকে।'
		}
	},
	{
		act: 10,
		as: 'admin',
		go: (x) => `${L}/create-plan-training/create?edit=${x.courseId}&step=launch`,
		target: 'editor-finish',
		title: { en: 'Publish and invite', bn: 'প্রকাশ ও আমন্ত্রণ' },
		text: (x, l) =>
			l === 'bn'
				? `L&D প্রকাশ করলে ${emp(x)} এনরোলড হন এবং আমন্ত্রণ পান। কোর্সটি তাঁর My Learning-এ চলে আসে।`
				: `Publishing enrolls ${emp(x)} and sends their invitation. The course lands in their My Learning.`,
		action: { label: { en: 'Publish & invite', bn: 'প্রকাশ ও আমন্ত্রণ' }, run: publishLaunch }
	},
	// 11. Enrollment
	{
		act: 11,
		as: 'admin',
		go: () => `${L}/enrollment?view=invitations`,
		target: 'page-main',
		title: { en: 'Invitations', bn: 'আমন্ত্রণ' },
		text: {
			en: 'Every launch sends an invitation batch. L&D sees who has started and can remind the people who have not.',
			bn: 'প্রতিটি চালুর সাথে আমন্ত্রণের একটি ব্যাচ যায়। কে শুরু করেছেন L&D দেখতে পায়, আর যাঁরা করেননি তাঁদের মনে করিয়ে দিতে পারে।'
		}
	},
	{
		act: 11,
		as: 'admin',
		go: (x) => `${L}/enrollment?view=participants&training=${x.courseId}`,
		target: 'page-main',
		title: (x, l) => (l === 'bn' ? `${emp(x)} এনরোলড` : `${emp(x)} is enrolled`),
		text: {
			en: 'Participants lists everyone in the course with their progress; here, one person. Requests to join or for more time also land on this page.',
			bn: 'Participants-এ কোর্সের সবাই তাঁদের অগ্রগতিসহ; এখানে একজন। যোগ দেওয়ার বা বেশি সময়ের অনুরোধও এই পেজে আসে।'
		}
	},
	// 12. The employee learns
	{
		act: 12,
		as: 'employee',
		go: () => `${L}/learn`,
		target: 'page-hero',
		title: { en: 'My learning home', bn: 'আমার শেখার হোম' },
		text: {
			en: 'Every employee lands here: what to do next, their courses in progress, and their figures for the year.',
			bn: 'প্রতিটি কর্মী এখানে আসেন: পরবর্তী কাজ, চলমান কোর্স, আর বছরের হিসাব।'
		}
	},
	{
		act: 12,
		as: 'employee',
		go: (x) => course(x),
		target: 'course-overview',
		title: { en: 'The course page', bn: 'কোর্স পেজ' },
		text: {
			en: 'What the course is, who teaches it, the due date, and the lessons in order. Start takes them to the first lesson.',
			bn: 'কোর্সটি কী, কে শেখান, শেষ তারিখ, আর পাঠগুলো ক্রমানুসারে। Start চাপলে প্রথম পাঠে যাওয়া যায়।'
		}
	},
	{
		act: 12,
		as: 'employee',
		go: (x) => course(x, `?lesson=${LESSON.video}`),
		target: 'lesson-frame',
		title: { en: 'Watch the video', bn: 'ভিডিও দেখুন' },
		text: {
			en: 'Video lessons remember where they stopped and mark themselves done near the end. The outline on the right shows where they are.',
			bn: 'ভিডিও পাঠ কোথায় থেমেছিল মনে রাখে, আর শেষের দিকে নিজে থেকেই সম্পন্ন হয়। ডান পাশের আউটলাইনে দেখা যায় কোথায় আছেন।'
		},
		action: { label: { en: 'Mark as watched', bn: 'দেখা হয়েছে' }, run: watchVideo }
	},
	{
		act: 12,
		as: 'employee',
		go: (x) => course(x, `?lesson=${LESSON.text}`),
		target: 'lesson-frame',
		title: { en: 'Read the lesson', bn: 'পাঠটি পড়ুন' },
		text: {
			en: 'A text lesson reads like a short article. Mark as read when done.',
			bn: 'টেক্সট পাঠ একটি ছোট লেখার মতো পড়া যায়। শেষ হলে Mark as read চাপুন।'
		},
		action: { label: { en: 'Mark as read', bn: 'পড়া হয়েছে' }, run: readText }
	},
	{
		act: 12,
		as: 'employee',
		go: (x) => course(x, `?lesson=${LESSON.quiz}`),
		target: 'lesson-frame',
		title: { en: 'Your turn: take the quiz', bn: 'আপনার পালা: কুইজ দিন' },
		text: {
			en: 'The trainer’s question is here. Pick an answer and submit; the score shows at once.',
			bn: 'প্রশিক্ষকের প্রশ্নটি এখানে। একটি উত্তর বেছে জমা দিন; নম্বর সাথে সাথে দেখায়।'
		},
		task: { done: quizTaken, showMe: takeQuiz }
	},
	{
		act: 12,
		as: 'employee',
		go: (x) => course(x, `?lesson=${LESSON.assignment}&resources=1`),
		target: 'resources-drawer',
		title: { en: 'The lesson’s documents', bn: 'পাঠের ডকুমেন্ট' },
		text: {
			en: 'Documents the trainer attached open from Resources: here, the cheat sheet for the assignment. Files download; links open.',
			bn: 'প্রশিক্ষক যে ডকুমেন্ট যুক্ত করেছেন তা Resources থেকে খোলে: এখানে অ্যাসাইনমেন্টের চিট শিট। ফাইল ডাউনলোড হয়; লিংক খোলে।'
		}
	},
	{
		act: 12,
		as: 'employee',
		go: (x) => course(x, assignmentQuery(x)),
		target: 'assignment-box',
		title: { en: 'Your turn: hand in the assignment', bn: 'আপনার পালা: অ্যাসাইনমেন্ট জমা দিন' },
		text: {
			en: 'An assignment is graded by the trainer. Type a short answer (or attach a file) and press Submit.',
			bn: 'অ্যাসাইনমেন্ট প্রশিক্ষক মূল্যায়ন করেন। একটি ছোট উত্তর লিখুন (বা ফাইল যুক্ত করুন) এবং Submit চাপুন।'
		},
		task: { done: assignmentSubmitted, showMe: submitAssignment }
	},
	{
		act: 12,
		as: 'employee',
		go: () => `${L}/learn/courses?tab=explore&view=materials`,
		target: 'materials',
		title: { en: 'The library', bn: 'লাইব্রেরি' },
		text: {
			en: 'Outside courses, L&D shares documents, videos and links in the library. Open one to read it; favourites are kept for later.',
			bn: 'কোর্সের বাইরে L&D লাইব্রেরিতে ডকুমেন্ট, ভিডিও ও লিংক শেয়ার করে। পড়তে একটি খুলুন; পছন্দেরগুলো পরে দেখার জন্য রাখা যায়।'
		}
	},
	// 13. The trainer grades
	{
		act: 13,
		as: 'trainer',
		go: () => `${L}/teach/submissions`,
		target: 'desk-main',
		title: { en: 'Submissions', bn: 'সাবমিশন' },
		text: {
			en: 'Answers waiting for this trainer, oldest first, then the graded ones.',
			bn: 'এই প্রশিক্ষকের অপেক্ষায় থাকা উত্তর, পুরোনোগুলো আগে, তারপর মূল্যায়িতগুলো।'
		}
	},
	{
		act: 13,
		as: 'trainer',
		go: (x) => `${L}/teach/submissions?case=${submissionId(x)}`,
		target: 'grade-box',
		title: { en: 'Your turn: grade it', bn: 'আপনার পালা: মূল্যায়ন করুন' },
		text: (x, l) =>
			l === 'bn'
				? `${emp(x)}-এর উত্তর ওপরে। নম্বর ও মতামত দিন, তারপর Pass চাপুন। Fail বা Return দিলে কর্মী আবার জমা দেন।`
				: `${emp(x)}’s answer is above. Give marks and feedback, then press Pass. Fail or Return sends it back for another try.`,
		task: { done: assignmentGraded, showMe: gradeAssignment }
	},
	// 14. The final test
	{
		act: 14,
		as: 'employee',
		go: (x) => course(x),
		target: 'course-overview',
		title: { en: 'The final test is open', bn: 'ফাইনাল টেস্ট খোলা' },
		text: {
			en: 'Every lesson is done and the assignment passed, so the final test is open.',
			bn: 'সব পাঠ শেষ এবং অ্যাসাইনমেন্ট পাস, তাই ফাইনাল টেস্ট খুলে গেছে।'
		}
	},
	{
		act: 14,
		as: 'employee',
		go: (x) => course(x, '/test'),
		target: 'desk-main',
		title: { en: 'Your turn: take the final test', bn: 'আপনার পালা: ফাইনাল টেস্ট দিন' },
		text: {
			en: 'Questions are drawn from the bank for each attempt, against the clock. Answer them and submit; the score shows at once. Show me answers them all correctly.',
			bn: 'প্রতিবার প্রশ্নব্যাংক থেকে প্রশ্ন আসে, সময় ধরে। উত্তর দিয়ে জমা দিন; নম্বর সাথে সাথে দেখায়। Show me সব সঠিক উত্তর দেবে।'
		},
		task: { done: courseCompleted, showMe: passFinal }
	},
	{
		act: 14,
		as: 'employee',
		go: (x) => course(x),
		target: 'course-overview',
		title: { en: 'Completed', bn: 'সম্পন্ন' },
		text: {
			en: 'The course is complete and its points are earned. The certificate now waits for L&D to release it.',
			bn: 'কোর্স সম্পন্ন এবং পয়েন্ট অর্জিত। সার্টিফিকেট এখন L&D-এর রিলিজের অপেক্ষায়।'
		}
	},
	// 15. Release the certificate
	{
		act: 15,
		as: 'admin',
		go: () => `${L}/certificates?tab=pending`,
		target: 'cert-filters',
		title: { en: 'The review queue', bn: 'রিভিউ কিউ' },
		text: {
			en: 'Completions on review courses wait here. Filter by course or training, type, department, how long they have waited, or completion date.',
			bn: 'রিভিউ কোর্সের সম্পন্নগুলো এখানে অপেক্ষা করে। কোর্স বা ট্রেনিং, ধরন, বিভাগ, কতদিন অপেক্ষা, বা সম্পন্নের তারিখ দিয়ে ফিল্টার করুন।'
		}
	},
	{
		act: 15,
		as: 'admin',
		target: 'cert-pending',
		title: { en: 'Your turn: release it', bn: 'আপনার পালা: রিলিজ করুন' },
		text: (x, l) =>
			l === 'bn'
				? `${emp(x)}-এর সারিতে চোখ আইকন দিয়ে প্রিভিউ দেখা যায়। Release চাপুন; সার্টিফিকেট নম্বর ও যাচাই কোডসহ ইস্যু হবে।`
				: `The eye icon on ${emp(x)}’s row previews it. Press Release; it is issued with a number and a verification code.`,
		task: { done: certIssued, showMe: releaseCert }
	},
	// 16. Collect the certificate
	{
		act: 16,
		as: 'employee',
		go: () => `${L}/learn/achievements?tab=certificates`,
		target: 'desk-main',
		title: { en: 'The certificate', bn: 'সার্টিফিকেট' },
		text: {
			en: 'Achievements shows every certificate. Open one to view it full size or download it; anyone can check it is genuine with its code.',
			bn: 'Achievements-এ সব সার্টিফিকেট। খুলে বড় করে দেখুন বা ডাউনলোড করুন; কোড দিয়ে যে কেউ যাচাই করতে পারেন এটি আসল কি না।'
		}
	},
	{
		act: 16,
		as: 'employee',
		go: () => `${L}/learn/achievements?tab=points`,
		target: 'desk-main',
		title: { en: 'Points and rewards', bn: 'পয়েন্ট ও পুরস্কার' },
		text: {
			en: 'Completing the course earned points. They can be spent on rewards; a request holds the points until L&D approves it. The guide redeems the cheapest reward.',
			bn: 'কোর্স সম্পন্ন করে পয়েন্ট এসেছে। এগুলো দিয়ে পুরস্কার নেওয়া যায়; অনুরোধ করলে L&D অনুমোদন না দেওয়া পর্যন্ত পয়েন্ট আটকে থাকে। গাইড সবচেয়ে কম পয়েন্টের পুরস্কারটি নেবে।'
		},
		action: { label: { en: 'Redeem a reward', bn: 'পুরস্কার নিন' }, run: redeemGift }
	},
	{
		act: 16,
		as: 'employee',
		go: (x) => `${L}/learn/achievements?tab=leaderboard&course=${busiestBoard(x)}`,
		target: 'leaderboard',
		title: { en: 'The leaderboard', bn: 'লিডারবোর্ড' },
		text: {
			en: 'Each course has a leaderboard: the top three on the podium and everyone else ranked by their best final score. A one-person course has no podium, so this shows their busiest course; pick another above.',
			bn: 'প্রতিটি কোর্সের লিডারবোর্ড: সেরা তিনজন পোডিয়ামে, বাকিরা সেরা ফাইনাল স্কোর অনুযায়ী। একজনের কোর্সে পোডিয়াম হয় না, তাই এখানে তাঁর সবচেয়ে ব্যস্ত কোর্সটি দেখানো হলো; ওপরে অন্যটি বেছে নিন।'
		}
	},
	// 17. Close the loop
	{
		act: 17,
		as: 'admin',
		go: () => `${L}/engagement?tab=redemptions`,
		target: 'redemptions',
		title: { en: 'Your turn: approve the reward', bn: 'আপনার পালা: পুরস্কার অনুমোদন করুন' },
		text: (x, l) =>
			l === 'bn'
				? `${emp(x)}-এর অনুরোধটি ওপরে। Approve চাপুন: পয়েন্ট খরচ হয় এবং স্টক থেকে একটি কমে।`
				: `${emp(x)}’s request is at the top. Press Approve: the points are spent and one comes off the stock.`,
		task: { done: giftApproved, showMe: approveGift }
	},
	{
		act: 17,
		as: 'admin',
		go: () => `${L}/overview`,
		target: 'ov-donut',
		title: { en: 'Back on the overview', bn: 'আবার ওভারভিউতে' },
		text: {
			en: 'The completion counts in the overview, and the employee’s line in next year’s MDP shows the course as done.',
			bn: 'সম্পন্নটি ওভারভিউতে গোনা হয়, আর পরের বছরের MDP-তে কর্মীর লাইনে কোর্সটি সম্পন্ন দেখায়।'
		}
	},
	{
		act: 17,
		as: 'admin',
		title: { en: 'That’s the whole journey', bn: 'পুরো যাত্রা শেষ' },
		text: {
			en: 'From the year’s setup to a certificate in the employee’s hands. Finishing resets the sample data and puts you back where you were. Replay it with Play guide in the dev simulator, or see everything built on the mind map.',
			bn: 'বছরের সেটআপ থেকে কর্মীর হাতে সার্টিফিকেট পর্যন্ত। শেষ করলে স্যাম্পল ডেটা রিসেট হবে এবং আপনি আগের জায়গায় ফিরবেন। ডেভ সিমুলেটরের Play guide দিয়ে আবার চালান, বা মাইন্ড ম্যাপে তৈরি সবকিছু দেখুন।'
		}
	}
];

/** The role-switch cards: whose perspective the guide is watching from now */
export const CARD: Record<As, { title: Text; text: Text }> = {
	admin: {
		title: { en: 'Now watching as the Admin', bn: 'এখন দেখছেন অ্যাডমিনের দৃষ্টিতে' },
		text: { en: 'The L&D and HR admin: runs the cycle, builds courses, reviews, plans, delivers and releases certificates.', bn: 'L&D ও HR অ্যাডমিন: সাইকেল চালান, কোর্স তৈরি করেন, রিভিউ, পরিকল্পনা ও ডেলিভারি করেন, সার্টিফিকেট রিলিজ করেন।' }
	},
	employee: {
		title: (x, l) => (l === 'bn' ? `এখন দেখছেন কর্মীর দৃষ্টিতে: ${emp(x)}` : `Now watching as the Employee: ${emp(x)}`),
		text: { en: 'Employees choose the trainings they need, take their courses and collect certificates and rewards.', bn: 'কর্মীরা প্রয়োজনীয় ট্রেনিং বেছে নেন, কোর্স করেন, আর সার্টিফিকেট ও পুরস্কার সংগ্রহ করেন।' }
	},
	supervisor: {
		title: (x, l) => (l === 'bn' ? `এখন দেখছেন সুপারভাইজারের দৃষ্টিতে: ${sup(x)}` : `Now watching as the Supervisor: ${sup(x)}`),
		text: (x, l) =>
			l === 'bn'
				? `${emp(x)}-এর সুপারভাইজার, একজন কর্মী হিসেবেই লগইন করা; তিনি ৫ কর্মদিবসের মধ্যে টিমের MDP-র প্রতিটি ট্রেনিংয়ে সিদ্ধান্ত দেন।`
				: `${emp(x)}’s supervisor, signed in as an employee too: they decide each training on their team’s MDPs within 5 working days.`
	},
	trainer: {
		title: (x, l) => (l === 'bn' ? `এখন দেখছেন প্রশিক্ষকের দৃষ্টিতে: ${trn(x)}` : `Now watching as the Trainer: ${trn(x)}`),
		text: { en: 'Trainers see the trainings they teach, fix content gaps, and grade assignments and results.', bn: 'প্রশিক্ষকেরা নিজেদের ট্রেনিং দেখেন, কনটেন্টের ঘাটতি ঠিক করেন, আর অ্যাসাইনমেন্ট ও ফল মূল্যায়ন করেন।' }
	}
};

// --- The mind map tour (ld-full-journey-guide): six steps over the L&D map, every node open; no role, no data ---------------

export const MAP_ACTS: Record<number, Both> = { 1: { en: 'The mind map', bn: 'মাইন্ড ম্যাপ' } };

export const MAP_STEPS: GuideStep[] = [
	{
		act: 1,
		as: 'admin',
		target: 'map-root',
		title: { en: 'Everything built in L&D', bn: 'L&D-এ যা তৈরি হয়েছে' },
		text: {
			en: 'This map shows every page, action and decision in Learning & Development, all opened up. It grows left to right: the three parts, their pages, then what happens on each.',
			bn: 'এই ম্যাপে Learning & Development-এর প্রতিটি পেজ, কাজ ও সিদ্ধান্ত, সব খোলা অবস্থায়। এটি বাঁ থেকে ডানে বাড়ে: তিনটি অংশ, তাদের পেজ, তারপর প্রতিটিতে কী ঘটে।'
		}
	},
	{
		act: 1,
		as: 'admin',
		target: 'map-learn',
		title: { en: 'Learn', bn: 'Learn: শেখা' },
		text: {
			en: 'For every employee: the MDP, courses and live trainings, the course player and final tests, schedule, library and Achievements with certificates, points and the leaderboard.',
			bn: 'সব কর্মীর জন্য: MDP, কোর্স ও লাইভ ট্রেনিং, কোর্স প্লেয়ার ও ফাইনাল টেস্ট, সময়সূচি, লাইব্রেরি, আর সার্টিফিকেট, পয়েন্ট ও লিডারবোর্ডসহ Achievements।'
		}
	},
	{
		act: 1,
		as: 'admin',
		target: 'map-teach',
		title: { en: 'Teach', bn: 'Teach: শেখানো' },
		text: {
			en: 'For trainers: the trainings they teach, content gaps, teaching analytics, and grading submissions.',
			bn: 'প্রশিক্ষকদের জন্য: তাঁদের ট্রেনিং, কনটেন্টের ঘাটতি, শেখানোর বিশ্লেষণ, আর সাবমিশন মূল্যায়ন।'
		}
	},
	{
		act: 1,
		as: 'admin',
		target: 'map-manage',
		title: { en: 'Manage', bn: 'Manage: পরিচালনা' },
		text: {
			en: 'For L&D and HR: the overview, courses and trainings, enrollment, certificates, the library, the Training Needs Analysis and engagement.',
			bn: 'L&D ও HR-এর জন্য: ওভারভিউ, কোর্স ও ট্রেনিং, এনরোলমেন্ট, সার্টিফিকেট, লাইব্রেরি, Training Needs Analysis এবং এনগেজমেন্ট।'
		}
	},
	{
		act: 1,
		as: 'admin',
		target: 'map-legend',
		title: { en: 'Reading the shapes', bn: 'আকারগুলো পড়া' },
		text: {
			en: 'Each shape is a kind of step: a page, a part of it, something a person does, something the system does, a decision, or an outcome. Red dashed arrows are hand-overs between roles.',
			bn: 'প্রতিটি আকার এক ধরনের ধাপ: পেজ, তার অংশ, কেউ যা করেন, সিস্টেম যা করে, সিদ্ধান্ত, বা ফলাফল। লাল ড্যাশ তীর মানে এক ভূমিকা থেকে আরেক ভূমিকায় হস্তান্তর।'
		}
	},
	{
		act: 1,
		as: 'admin',
		target: 'map-tools',
		title: { en: 'Explore it yourself', bn: 'নিজে ঘুরে দেখুন' },
		text: {
			en: 'Expand or collapse, show hand-overs, zoom and fit. Click any shape to open its screen, acting as its role. Or start the full journey to watch one employee go from setup to certificate.',
			bn: 'খুলুন বা গুটিয়ে নিন, হস্তান্তর দেখুন, জুম করুন। যেকোনো আকারে ক্লিক করলে তার স্ক্রিন খোলে, সেই ভূমিকায়। অথবা পুরো যাত্রা শুরু করে দেখুন একজন কর্মী সেটআপ থেকে সার্টিফিকেট পর্যন্ত কীভাবে যান।'
		}
	}
];

/** The steps with a role-switch card before every change of role */
export function withCards(steps: GuideStep[]): GuideStep[] {
	return steps.flatMap((s, i) => (i && s.as !== steps[i - 1].as ? [{ act: s.act, as: s.as, card: true as const, title: CARD[s.as].title, text: CARD[s.as].text }, s] : [s]));
}
