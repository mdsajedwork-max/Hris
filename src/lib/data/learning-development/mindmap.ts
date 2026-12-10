// The Learning & Development menu as a mind map (shown at /learning-development-map): panels, pages, tabs, and the main
// flows inside them, where each step is marked as something the user does, something the system does on its own, or a
// decision (a yes/no the system or a reviewer makes). Kept by hand: update it when the menu or a flow changes.

import { buildMap, mapKit } from '$lib/mindmap/build';

const { node, panel, page, part, act, sys, dec, out } = mapKit();

const ROOT = node('root', 'Learning & Development', [
	panel(
		'Learn',
		[
			page(
				'Dashboard',
				[
					part('Continue course', [act('Resume / Start course', 'Learner', [sys('Opens the next lesson')])]),
					part('Learning at a glance', [part('Progress ring + course status'), part('Activity grid (learning year)')]),
					part('Up next', [sys('Picks the 3 most urgent courses', [], 'Overdue first, then nearest due date')]),
					part('Your trainings', [part('Next live sessions (max 3)')]),
					part('Calendar', [part('Trainings tab (sessions)'), part('Courses tab (due dates)')]),
					part('Learning timeline')
				],
				'Home of the learner: what to do next'
			),
			page(
				'MDP',
				[
					dec('Is a TNA cycle open for me?', 'System', [
						out('No: "No TNA cycle is open"'),
						act('Start MDP', 'Learner', [
							sys('Shows my level, cluster and courses done in 5 years'),
							act('Pick trainings per category', 'Learner', [
								part('Common by level · Functional by cluster · Leadership'),
								act('Propose an Additional training', 'Learner', [], 'Title, type and why it is needed')
							]),
							act('Submit', 'Learner', [
								dec('Supervisor review', 'Supervisor', [
									out('Returned: change and submit again'),
									act('Approve, reject or swap lines', 'Supervisor'),
									act('Approve and send to HR', 'Supervisor', [sys('Late reviews escalate to the next manager')]),
									dec('HR review', 'HR', [
										act('Approve or defer each line', 'HR'),
										dec('Additional training?', 'HR', [out('Map to a catalogue course'), out('Keep as a new course'), out('Decline with a reason')]),
										out('Returned by HR'),
										sys('Approved: plan locked + enrolled', [], 'Enrolled in each catalogue course on the plan')
									])
								])
							])
						])
					]),
					part('Team MDPs (supervisors)', [part('Waiting for you · Escalated to you'), act('Nominate a direct report', 'Supervisor', [], 'Starts an MDP for someone who has none')]),
					act('Print my plan', 'Learner'),
					act('Review a completed training', 'Supervisor', [], 'Once, from 30 days after completion: applied, rating, comment')
				],
				'Management Development Plan for the TNA cycle'
			),
			page(
				'Courses & Trainings',
				[
					part('Courses tab', [
						act('Open a course', 'Learner', [
							part('Course page (overview + modules)'),
							act('Play a lesson', 'Learner', [
								sys('Video / audio reaches 90%: marked done'),
								act('Mark as done / read', 'Learner'),
								dec('Has a follow-up?', 'System', [
									out('No: Next is open'),
									act('Take quiz / test / open assignment', 'Learner', [
										dec('Must pass?', 'Trainer setting', [
											out('Taking it is enough: Next unlocks'),
											dec('Passed?', 'System', [out('Yes: Next unlocks'), out('No: retry, Next stays locked')])
										]),
										act('Hand in assignment', 'Learner', [
											dec('Trainer grades', 'Trainer', [out('Waiting for grading'), out('Returned: resubmit'), out('Passed: Next unlocks')])
										])
									])
								]),
								act('Open Resources drawer', 'Learner', [], 'Download notes and documents')
							]),
							dec('All lessons and follow-ups counted?', 'System', [
								out('No: final test locked'),
								act('Take final test', 'Learner', [
									dec('Passed?', 'System', [
										dec('Results reviewed before release?', 'Course setting', [out('Yes: waits for L&D to verify'), sys('Completed: certificate + points')]),
										dec('Attempts left?', 'System', [out('Yes: try again'), act('Ask for another attempt', 'Learner')])
									])
								])
							])
						])
					]),
					part('Trainings tab', [part('Upcoming sessions (Join online)'), part('Past: attendance + recordings')]),
					part('Exams tab', [part('Filters: Available · Locked · Completed')]),
					part('Explore tab', [
						act('Request to join', 'Learner', [dec('L&D approves?', 'L&D Admin', [sys('Yes: enrolled'), out('No: reason shown')])]),
						part('Materials (library, favorites)')
					]),
					part('Header links', [part('Notices'), part('Requests'), part('Help (FAQ)')])
				],
				'Everything the learner takes, in one place'
			),
			page(
				'Achievements',
				[
					part('Certificates'),
					part('Points & rewards', [act('Redeem a reward', 'Learner', [sys('Points held'), dec('L&D approves?', 'L&D Admin', [out('Handed over'), out('Rejected: points back')])])]),
					part('Leaderboard', [part('Podium: top three waving'), part('Ranked list + my place')])
				],
				'Certificates, points and rank'
			)
		],
		'Every employee'
	),
	panel(
		'Teach',
		[
			page(
				'My Teaching',
				[
					part('Trainings I teach', [
						part('Card: status, completion, score, rating'),
						act('Manage course content', 'Trainer', [sys('Opens the course editor on Content')], 'Add modules, lessons, quizzes, assignments and the final test'),
						act('Attendance (live trainings)', 'Trainer'),
						act('Course analytics', 'Trainer')
					]),
					part('Needs you', [part('Content gaps to fix'), part('Results to verify')]),
					act('New training', 'Trainer')
				],
				'Also shown to the Super Admin'
			),
			page('Teaching Analytics', [part('KPIs: learners, completion, pass rate, rating, hours'), part('Tabs: Overview · People · Assessments')]),
			page('Submissions', [
				part('Waiting · Graded'),
				act('Open a submission', 'Trainer', [
					dec('Grade', 'Trainer', [out('Pass: counts toward completion'), out('Fail'), out('Return: learner resubmits')])
				])
			])
		],
		'Trainers'
	),
	panel(
		'Manage',
		[
			page('Overview', [
				part('KPI cards (12-month trends)'),
				part('Overview tab', [part('Learning activity'), part('Status donut', [part('Learners · avg progress · pass rate · overdue')]), part('Progress by department'), part('Needs action')]),
				part('Courses tab', [part('Most enrolled'), part('Completed vs overdue'), part('Course list')]),
				part('Assessments tab', [part('Pass rate over time'), part('Score distribution'), part('Hardest questions')]),
				part('People tab', [part('Top performers'), part('People list + CSV')])
			]),
			page('Manage Courses & Trainings', [
				act('Create course / live training', 'Admin or Trainer', [
					act('Course → Trainer → People steps', 'Admin or Trainer'),
					act('Save as draft', 'Admin or Trainer', [sys('Opens the editor on Content')]),
					act('Content + Final test steps', 'Admin or Trainer', [act('Add lessons: video, text, audio, quiz, assignment', 'Admin or Trainer'), act('Set follow-ups: must pass or not', 'Admin or Trainer')]),
					dec('Who is launching?', 'System', [
						act('Trainer: Submit for review', 'Trainer', [dec('L&D publishes?', 'L&D Admin', [out('Back to draft')])]),
						dec('Content complete?', 'System', [out('No: Publish blocked'), act('Publish & invite', 'L&D Admin', [sys('People enrolled, invitations sent, progress records made')])])
					])
				]),
				part('Need you: drafts and content gaps'),
				part('Filter: category · E-learning · Live'),
				part('Course page: content outline, learners, rules, history'),
				part('Recordings for live sessions'),
				part('Categories & trainers')
			]),
			page('Enrollment', [
				part('Requests tab', [dec('Approve or reject', 'L&D Admin', [sys('Approved join: enrolled'), out('Rejected with reason')])]),
				part('Invitations tab', [act('Remind not started', 'L&D Admin')]),
				part('Participants tab', [act('Mark attendance', 'Trainer or Admin', [sys('Progress from attendance')]), part('Hours report')]),
				act('Invite people', 'L&D Admin', [dec('Already in it?', 'System', [out('Yes: skipped'), sys('No: enrolled + invitation batch')])])
			]),
			page('Certificates', [
				dec('Issue on completion or review?', 'Course setting', [sys('Auto: issued'), act('Review queue: release', 'L&D Admin')]),
				part('Pending tab', [
					part('Filter: course · type · department · wait · dates'),
					dec('Release or reject', 'L&D Admin', [sys('Released: issued'), out('Rejected with a reason')]),
					act('Release all', 'L&D Admin')
				]),
				part('Issued tab', [part('Search + filter register'), act('Open a certificate', 'L&D Admin'), act('Revoke with a reason', 'L&D Admin')]),
				part('Reports tab: issued, downloads, revoked'),
				part('Templates tab: certificate design'),
				part('Verify tab: check a certificate code')
			]),
			page('Library', [
				part('Categories'),
				act('Add item + audience', 'L&D Admin', [
					dec('Publish now?', 'L&D Admin', [out('Kept as a draft'), sys('Shows in learners’ Explore → Materials')])
				], 'Everyone, or chosen departments, designations or categories')
			]),
			page(
				'Training Needs Analysis',
				[
					part('Master data', [
						part('Levels: designations to Top · Mid · Junior'),
						part('Clusters: who sees which Functional training'),
						part('Course & training lister', [act('Edit the catalogue as a draft', 'HR'), act('Publish the lister', 'HR')])
					]),
					part('Cycles', [
						part('All cycles'),
						act('Create a cycle', 'HR', [sys('Starts as a Draft')], 'After a data reset there is none: create the first'),
						part('Setup stage', [
							act('Set dates, budget, category rules, eligibility', 'HR'),
							sys('Pre-check: people with no level, supervisor or cluster', [], 'Informs; does not stop publishing'),
							sys('Offerings preview from the published lister', [], 'Live while Draft'),
							dec('Publish the cycle?', 'HR', [
								out('Another cycle is published: close it first'),
								out('Fields missing: fix, then publish'),
								sys('Published: offerings frozen, MDPs open', [], 'Later catalogue edits no longer change this cycle')
							])
						]),
						part('Collect stage', [
							part('HR review queue'),
							part('MDP roster', [act('Start an MDP on someone’s behalf', 'HR'), act('Reassign supervisor or override status', 'HR', [], 'With a reason in the log')]),
							part('TNA dashboard'),
							part('Demand by course'),
							act('Close the cycle', 'HR', [], 'From its close date')
						]),
						part('Plan stage', [
							part('Calendar: budget allocation'),
							act('Build batches from approved demand', 'HR', [sys('Minimum batch size; extras wait on a waitlist'), sys('Lines become Scheduled')])
						]),
						part('Deliver stage', [sys('Lines become Completed or No-show', [], 'From the training’s attendance and progress'), act('Record actual costs', 'HR')])
					])
				],
				'One page: master data, then each cycle’s Setup → Collect → Plan → Deliver'
			),
			page('Learners', [part('Filter: department · enrolled or not'), act('Open a learner profile', 'L&D Admin', [part('Courses, progress, certificates, MDPs')])], 'Admins only'),
			page('Engagement', [part('Rewards + redemptions'), part('FAQ'), part('Circulars'), part('Quotes')], 'Each with an audience: departments, designations, categories')
		],
		'L&D Admins'
	)
]);

// Targets by label, or `parent / label` where a label repeats: [address, demo state]
const TARGETS: Record<string, [string?, string?]> = {
	Dashboard: ['learn'],
	MDP: ['learn/mdp'],
	'Courses & Trainings': ['learn/courses'],
	Achievements: ['learn/achievements'],
	'Courses & Trainings / Courses tab': ['learn/courses?tab=courses'],
	'Trainings tab': ['learn/courses?tab=trainings'],
	'Exams tab': ['learn/courses?tab=exams'],
	'Explore tab': ['learn/courses?tab=explore'],
	Notices: ['learn/courses?show=notices'],
	Requests: [, 'my-requests'],
	'Help (FAQ)': ['learn/courses?show=help'],
	'Open a course': [, 'course-new'],
	'Course page (overview + modules)': [, 'course-new'],
	'Play a lesson': [, 'lesson-not-done'],
	'Video / audio reaches 90%: marked done': [, 'lesson-not-done'],
	'Mark as done / read': [, 'lesson-not-done'],
	'Open Resources drawer': [, 'lesson-not-done'],
	'Has a follow-up?': [, 'followup-open'],
	'No: Next is open': [, 'quiz-passed'],
	'Take quiz / test / open assignment': [, 'followup-open'],
	'Must pass?': [, 'quiz-failed'],
	'Taking it is enough: Next unlocks': [, 'quiz-optional-failed'],
	'Must pass? / Passed?': [, 'quiz-failed'],
	'Yes: Next unlocks': [, 'quiz-passed'],
	'No: retry, Next stays locked': [, 'quiz-failed'],
	'Hand in assignment': [, 'assignment-open'],
	'Trainer grades': [, 'assignment-submitted'],
	'Waiting for grading': [, 'assignment-submitted'],
	'Returned: resubmit': [, 'assignment-returned'],
	'Passed: Next unlocks': [, 'assignment-passed'],
	'All lessons and follow-ups counted?': [, 'final-locked'],
	'No: final test locked': [, 'final-locked'],
	'Take final test': [, 'final-available'],
	'Take final test / Passed?': [, 'final-failed'],
	'Completed: certificate + points': [, 'course-completed'],
	'Attempts left?': [, 'final-failed'],
	'Yes: try again': [, 'final-failed'],
	'Ask for another attempt': [, 'final-exhausted'],
	'Request to join': [, 'join-requested'],
	'Request to join / L&D approves?': [, 'join-requested'],
	'No: reason shown': [, 'join-rejected'],
	'Achievements / Certificates': ['learn/achievements?tab=certificates'],
	'Points & rewards': ['learn/achievements?tab=points'],
	'Redeem a reward': [, 'reward-requested'],
	'Points held': [, 'reward-requested'],
	Leaderboard: ['learn/achievements?tab=leaderboard'],
	'My Teaching': ['teach'],
	'Teaching Analytics': ['teach/analytics'],
	Submissions: ['teach/submissions'],
	'Open a submission': [, 'grade-waiting'],
	Grade: [, 'grade-waiting'],
	Overview: ['overview'],
	'Overview / Courses tab': ['overview?tab=courses'],
	'Assessments tab': ['overview?tab=assessments'],
	'People tab': ['overview?tab=people'],
	'Manage Courses & Trainings': ['create-plan-training'],
	'Create course / live training': ['create-plan-training/create'],
	'Content + Final test steps': [, 'editor-content'],
	'Add lessons: video, text, audio, quiz, assignment': [, 'editor-content'],
	'Set follow-ups: must pass or not': [, 'editor-content'],
	'Trainer: Submit for review': [, 'pending-review'],
	'L&D publishes?': [, 'pending-review'],
	'Content complete?': [, 'draft-missing'],
	'No: Publish blocked': [, 'draft-missing'],
	Enrollment: ['enrollment'],
	'Requests tab': [, 'enrollment-request'],
	'Approve or reject': [, 'enrollment-request'],
	'Invitations tab': ['enrollment?view=invitations'],
	'Participants tab': ['enrollment?view=participants'],
	'Manage / Certificates': ['certificates'],
	Library: ['knowledge-library'],
	'Training Needs Analysis': ['tna'],
	'Master data': ['tna?view=level'],
	'Levels: designations to Top · Mid · Junior': ['tna?view=level'],
	'Clusters: who sees which Functional training': ['tna?view=cluster'],
	'Course & training lister': ['tna?view=lister'],
	'All cycles': ['tna?view=cycles'],
	'Setup stage': ['tna?view=setup'],
	'Collect stage': ['tna?view=review'],
	'HR review queue': ['tna?view=review'],
	'MDP roster': ['tna?view=mdps'],
	'TNA dashboard': ['tna?view=dashboard'],
	'Demand by course': ['tna?view=demand'],
	'Plan stage': ['tna?view=plan'],
	'Calendar: budget allocation': ['tna?view=calendar'],
	'Deliver stage': ['tna?view=delivery'],
	'Print my plan': ['learn/mdp/print'],
	'Course analytics': ['teach/analytics'],
	'New training': ['create-plan-training/create'],
	Learners: ['people'],
	Engagement: ['engagement']
};
const PANEL_ROLE: Record<string, string> = { Learn: 'employee', Teach: 'trainer', Manage: 'admin' };

// Hand-overs between flows: a step here starts or feeds a step on another page, panel or role. Keys as in TARGETS.
const HANDOVERS: [string, string, string][] = [
	['Request to join', 'Approve or reject', 'Request goes to L&D'],
	['Approved join: enrolled', 'Courses & Trainings / Courses tab', 'Shows in the learner’s courses'],
	['Rejected with reason', 'No: reason shown', 'Learner sees the reason'],
	['Ask for another attempt', 'Approve or reject', 'Request goes to L&D'],
	['Hand in assignment', 'Open a submission', 'Waits in the trainer’s Submissions'],
	['Grade', 'Trainer grades', 'Result back to the learner'],
	['Yes: waits for L&D to verify', 'Results to verify', 'Waits for a reviewer'],
	['Completed: certificate + points', 'Issue on completion or review?', 'Certificate rule'],
	['Auto: issued', 'Achievements / Certificates', 'Learner’s certificates'],
	['Review queue: release', 'Achievements / Certificates', 'Learner’s certificates'],
	['Points held', 'Rewards + redemptions', 'Waits in Engagement'],
	['Rewards + redemptions', 'Redeem a reward / L&D approves?', 'L&D decides'],
	['Publish & invite', 'Courses & Trainings / Courses tab', 'Learners see it'],
	['Publish & invite', 'Invitations tab', 'Invitation batch'],
	['No: enrolled + invitation batch', 'Courses & Trainings / Courses tab', 'Learners see it'],
	['Mark attendance', 'Past: attendance + recordings', 'Learner’s attendance'],
	['Add item + audience', 'Materials (library, favorites)', 'Learners see it'],
	['Circulars', 'Notices', 'Learners see it'],
	['FAQ', 'Help (FAQ)', 'Learners see it'],
	['Published: offerings frozen, MDPs open', 'Is a TNA cycle open for me?', 'Learners see the MDP banner'],
	['Publish the lister', 'Offerings preview from the published lister', 'Next cycles offer from it'],
	['Approve and send to HR', 'HR review queue', 'Waits in HR review'],
	['Approved: plan locked + enrolled', 'Courses & Trainings / Courses tab', 'Its courses show for the learner'],
	['Approved: plan locked + enrolled', 'Build batches from approved demand', 'Counts as approved demand'],
	['Build batches from approved demand', 'Create course / live training', 'Becomes a training'],
	['Mark attendance', 'Lines become Completed or No-show', 'Feeds TNA delivery'],
	['Lines become Completed or No-show', 'Review a completed training', 'Supervisor reviews after 30 days'],
	['Manage course content', 'Content + Final test steps', 'Same course editor']
];

/** What the shared MindMap draws: the tree with targets and demo states filled in, and the hand-overs between flows */
export const LD = buildMap(ROOT, { name: 'L&D', base: '/learning-development/', targets: TARGETS, panelRoles: PANEL_ROLE, handovers: HANDOVERS });
