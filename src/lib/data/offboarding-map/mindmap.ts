// The Offboarding menu as a mind map (shown at /offboarding-map): one panel per actor, their screens, and the main flows
// inside them, where each step is marked as something the user does, something the system does on its own, or a decision.
// The exit is a relay between desks (FRD section 4.1, exceptions in 4.2, approval lanes in self-exit/config.ts), so the
// dashed hand-overs carry the flow from resignation to a closed case. Kept by hand: update it when a desk or flow changes.

import { buildMap, mapKit, type Target } from '$lib/mindmap/build';

const { node, panel, page, part, act, sys, dec, out } = mapKit();

// The three results of an approver's decision, for each lane
const decision = (label: string, who: string, approved: string) => dec(label, who, [out(approved), out('Returned to HR with a comment'), out('Rejected with a reason')]);

// A department's checklist for one employee (clearance-checklist-templates): copied from the admin's list when HR accepts
const checklist = (dept: string) =>
	act(`Work the ${dept} checklist`, dept, [
		act('Tick items, add or remove one for this employee', dept, [sys('Added and removed items are written to the case history')]),
		act('Record a damage value on an item', dept, [sys('Counts toward the clearance dues')])
	]);
// Releasing a checklist clearance: Cleared needs every item ticked
const release = (dept: string) =>
	dec(`${dept} releases?`, dept, [out('Cleared: every checklist item ticked'), out('Cleared with dues: amount and comment'), out('Rejected: back to the employee')]);
// The departments that got a desk with the checklists
const checklistDesk = (dept: string, note?: string) => page(dept, [checklist(dept), release(dept)], note);

const ROOT = node('root', 'Offboarding', [
	panel(
		'Employee',
		[
			page(
				'Overview',
				[part('Good to know first', [], 'One page with Your journey under it, no tabs'), part('Your journey: steps to the release letter'), act('Start Exit Process', 'Employee', [sys('Opens the application form')])],
				'Landing page; shows the tracker once a request exists'
			),
			page('Apply', [
				part('Summary strip', [], 'Last working day, notice, estimated settlement and clearance form, live as you fill in'),
				act('Step 1: check your details', 'Employee', [
					dec('Details correct?', 'Employee', [out('Yes: continue'), act('Report what HR should correct', 'Employee', [sys('HR sees a correction request')])])
				]),
				act('Step 2: last day, reason and letter', 'Employee', [
					sys('Notice period and last working day worked out', [], 'From the notice rules for the job type'),
					part('Exit timeline', [], 'Submitted, You are here, Last working day, Expected payment; the days ahead fill like a loading bar'),
					sys('Shortfall warning', [], 'Only when the last day is earlier than the notice allows')
				], 'Date, reason and signed letter in one row'),
				act('Step 3: review', 'Employee', [act('Submit the resignation', 'Employee', [sys('Case created: waits for the department head')])])
			]),
			page('Tracker', [
				part('Tracker overview tab', [
					part('Tracker timeline', [], 'Submitted, You are here, Last working day, Expected payment; fills like a loading bar'),
					part('Every step so far, view only', [], 'Answers, handover status, clearances, settlement, approvals, payment')
				], 'Leftmost tab'),
				part('Tracker needs you tab', [], 'What waits on you, with the activity timeline under it'),
				part('Progress tab', [
					part('Only the current step', [], 'Its own work only; once the case moves on, that work counts as done and moves to Overview'),
					part('Routing step work', [act('Answer the exit interview', 'Employee', [sys('Questions come from the route template; only HR sees the answers')], 'Live right after submit; can change answers until the case moves on')]),
					part('Exit tasks step work', [
						part('Status cards on the right', [], 'Exit interview, handover, clearances, stacked'),
						act('Hand over and sign the clearance form', 'Employee', [sys('Successor acknowledges'), sys('Supervisor acknowledges')], 'In the last 3 working days'),
						part('Still to return or settle', [], "Each department's checklist items not ticked yet"),
						act('Fix a rejected clearance', 'Employee', [sys('The department sees the answer again')]),
						act('Attach the distributor letter', 'Employee', [], 'Sales route: scanned letterhead')
					])
				], 'Seven stages: Application, Routing, HR acceptance, Exit tasks, Settlement, Approval, Payment'),
				part('Tracker notices', [], 'An overdue handover shows in Notices, at the end of the tab row'),
				act('Withdraw the resignation', 'Employee', [
					dec('Has HR accepted it?', 'System', [out('No: withdrawn at once'), act('Ask HR to withdraw', 'Employee', [sys('Head of HR decides in the Exit Desk')])])
				], 'Button at the end of the tab row'),
				act('Request an experience certificate', 'Employee', [sys('Possible once the case is closed')])
			])
		],
		'Every employee who resigns'
	),
	panel(
		'Supervisor',
		[
			page(
				'Team Exits',
				[
					part('Tabs', [part('Team needs you tab', [], 'Opens first when something waits on you'), part('To forward filter'), part('Exit tasks filter'), part('Settlement and payment filter'), part('Closed filter')]),
					part('Team notices', [], 'Overdue items, in Notices at the end of the tab row'),
					dec('Sales case?', 'System', [
						act('Forward to HR', 'Supervisor', [sys('Moves to HR acceptance')]),
						act('Forward to Sales Admin', 'Supervisor', [sys('Waits for the Unit Director and Sales Head signatures')])
					]),
					act('Acknowledge the handover', 'Supervisor', [sys('Handover counted as received')]),
					act(
						'Release the supervisor clearance',
						'Supervisor',
						[
							checklist('Supervisor'),
							dec('Supervisor releases?', 'Supervisor', [out('Cleared: every checklist item ticked'), out('Cleared with dues: amount and comment'), out('Rejected: back to the employee')])
						],
						'Head of Department clearance works the same way'
					),
					act('Report an emergency case (death)', 'Supervisor', [sys('HR case opens: employee signature and exit interview waived'), out('HR adds the nominee documents')])
				],
				'The supervisor or department head of the employees who report to them'
			)
		],
		'Supervisors and department heads'
	),
	panel(
		'HR',
		[
			page('Exit Desk', [
				part('HR notices', [], 'Overdue items, in Notices at the end of the tab row'),
				part('Board tabs', [part('Inbox tab', [], 'What waits on HR, grouped by step'), part('Accept tab'), part('Exit tasks tab'), part('Top Sheet tab'), part('Returned tab'), part('Close tab')]),
				dec('Accept, hold or reject?', 'HR', [
					act('Accept: set last day and notice decision', 'HR', [
						sys('Clearance form issued; clearances open in every department'),
						sys('Each clearance gets its checklist', [], "The employee department's version if the admin set one, else the global list")
					]),
					out('Hold: reason shown to the employee'),
					out('Reject: case closes')
				]),
				act('Run the exit interview', 'HR', [sys("Reads the employee's answers, may meet them, then records it done"), sys('Required before the Top Sheet; waived for a death')]),
				dec('Everything released?', 'System', [
					out('No: Top Sheet locked'),
					act('Grant a gate exception', 'HR', [], 'Head of HR approves, with a reason'),
					act('Publish the Top Sheet', 'HR', [
						sys('Calculation frozen as a version; approval chain built'),
						dec('Net payable negative?', 'System', [out('No: Accounts pays'), act('Decide the recovery', 'HR', [out('Write off'), out('Follow up')], 'Head of HR and GCPO')])
					])
				]),
				dec('File returned or rejected?', 'Approver', [
					act('Returned: fix and resubmit', 'HR', [sys('SLA restarts')]),
					act('Rejected: publish a new Top Sheet version', 'HR', [sys('Approval chain restarts')])
				]),
				act('Sign as Head of HR', 'HR', [sys('With the CFO; both must sign this step')]),
				act('Close the case', 'HR', [sys('Closing checklist: set inactive, letter, archive'), out('Archived')]),
				act('Issue the experience certificate', 'HR'),
				act('Decide the withdrawal', 'HR', [out('Approved: case withdrawn'), out('Declined: case continues')], 'Head of HR approves after acceptance'),
				act('Acknowledge a correction', 'HR', [sys('The employee’s details are fixed')])
			]),
			page('Create an exit', [
				dec('Exit type?', 'HR', [
					out('Death: nominee and documents, no employee steps'),
					out('Dismissal, discharge, termination or retirement: order reference')
				]),
				sys('Case opens accepted; exit interview scheduled; clearances open')
			])
		],
		'HR'
	),
	panel(
		'Departments',
		[
			part('Department needs you tab', [], 'Every department desk opens on what waits on it'),
			part('Department notices', [], 'Overdue clearances, in Notices at the end of the tab row'),
			page('IT', [
				act('Release the IT clearance', 'IT', [
					checklist('IT'),
					act('Record the damage value', 'IT'),
					dec('IT releases?', 'IT', [out('Cleared: every checklist item ticked'), out('Cleared with dues: damage value goes to the Top Sheet'), out('Rejected: back to the employee')])
				])
			]),
			page('Accounts', [
				part('Clearances tab', [
					act('State dues and release the clearance', 'Accounts', [
						checklist('Accounts'),
						dec('Accounts releases?', 'Accounts', [out('Cleared: every checklist item ticked'), out('Cleared with dues: goes to the Top Sheet'), out('Rejected: back to the employee')])
					])
				]),
				part('Payments tab', [
					dec('Pay or recover?', 'Accounts', [
						act('Record the payment', 'Accounts', [sys('Reference, date and amount saved; the employee is told')]),
						act('Raise a recovery', 'Accounts', [sys('A negative net is not paid')])
					])
				])
			]),
			page('RSM / ASM', [
				checklist('RSM / ASM'),
				act('Verify the distributor letter', 'RSM / ASM', [
					dec('Letter correct?', 'RSM / ASM', [out('Verified: release the RSM clearance'), out('Rejected: employee attaches a new letter')])
				])
			]),
			page('Sales Admin', [
				part('Signatures tab', [
					act('Record the Unit Director and Sales Head signatures', 'Sales Admin', [act('Send the original to HR', 'Sales Admin', [sys('Moves to HR acceptance')])])
				]),
				part('Clearances tab', [act('Release the Sales clearance', 'Sales Admin', [checklist('Sales Admin'), sys('Opens after the RSM / ASM clearance is released')])])
			]),
			checklistDesk('Admin', 'Assets to return; damage counts toward asset damage'),
			checklistDesk('Store'),
			checklistDesk('Canteen'),
			checklistDesk('AEFPS', 'Fair price shop'),
			checklistDesk('Legal', 'Also the director nomination withdrawal, for a nominated director')
		],
		'Departments that clear an exiting employee'
	),
	panel(
		'Approvers',
		[
			part('Approval needs you tab', [], "Files waiting at the lane's step"),
			part('Approval notices', [], 'Overdue files, in Notices at the end of the tab row'),
			page('IAC', [decision('IAC decides', 'IAC', 'Approved: next step')], 'Covers the Billing step too'),
			page('Head of IAC', [decision('Head of IAC decides', 'Head of IAC', 'Approved: next step')]),
			page('CFO', [decision('CFO decides', 'CFO', 'Signed: step done when Head of HR signs too')], 'Head of HR and CFO both sign this step'),
			page('GCPO', [
				decision('GCPO decides', 'GCPO', 'Instruction given: Accounts pays'),
				part('Overdue tab', [sys('Overdue tasks by owner, with escalation wording'), act('Add a comment to a file', 'GCPO')])
			])
		],
		'The approval chain after the Top Sheet'
	),
	panel(
		'Super Admin',
		[
			page('Every desk', [
				part('Opens every Offboarding page without switching role'),
				part('Department and Approval Desk act as a default lane', [], 'The lane with the most waiting, or ?lane= in the address'),
				act('Work another lane', 'Super Admin', [sys('Act as that role in the Dev simulator')])
			]),
			page(
				'Admin Overview',
				[
					part('Admin overview tab', [], 'Insight tiles, cases by stage, exits by month, reasons for leaving'),
					part('Admin pipeline tab', [act('Open a case waiting longest', 'Super Admin', [sys('Opens it on the Exit Desk')])], 'Open cases by stage, average days in each stage against its SLA'),
					part('Admin clearances tab', [], 'Days to release and rejections by department, dues, asset damage, open checklist items'),
					part('Admin exit interview tab', [sys('Totals only: no names, fewer than 3 answers not shown')], 'Rating averages, choices, anonymous suggestions'),
					part('Admin attrition tab', [], 'Leavers by department, tenure, route and job type; notice shortfall'),
					act('Pick a chart bar', 'Super Admin', [sys('Opens the matching report, filtered')])
				],
				'Read-only dashboard over every case'
			),
			page(
				'Reports',
				[
					part('Report catalogue', [], 'Exit register, pending clearances, overdue, settlement, notice shortfall, dues, withdrawals, exit interview summary'),
					act('Filter and sort a report', 'Super Admin', [sys('Kept in the address, so a link opens it the same way')]),
					act('Export CSV', 'Super Admin', [sys('Only the rows shown, in the shown order')]),
					act('Print a report', 'Super Admin', [sys('Title, filters and table only')])
				],
				'Every report as a table'
			)
		],
		'The default role; sees and acts on everything'
	),
	panel(
		'System Admin',
		[
			page('Exit Settings', [
				part('Notices: values to confirm', [act('Mark a value confirmed', 'System Admin')], 'Placeholder values HR and Finance still owe an answer on'),
				part('Notice rules tab', [part('Notice days by job type')]),
				part('SLAs tab', [part('SLA days per step')]),
				part('Escalation tab', [part('Reminders and the escalation chain')]),
				part('Benefits and settlement tab', [part('PF, gratuity and WPPF rules')]),
				part('Delegation of Authority tab', [
					act('Set lane order, signers and minimum net', 'System Admin', [sys('A lane is skipped when the file is below its minimum net payable'), sys('An alternate signs for an absent role')])
				]),
				part('Clearance checklists tab', [
					part('Department tabs', [], "The HRIS's departments; they are managed elsewhere, not here"),
					act("Edit a clearance's global list", 'System Admin', [sys('Copied into cases HR accepts from now on')]),
					act('Give a department its own list', 'System Admin', [
						dec('Add to or replace the global list?', 'System Admin', [out("Add: global items plus the department's"), out("Replace: only the department's items")])
					])
				]),
				part('Exit interview tab', [act('Edit the questions for a route', 'System Admin', [sys('Copied into each case when the resignation is submitted')])], 'One template each for Corporate, Factory and Sales'),
				part('Templates tab', [part('Wording of letters and forms')])
			])
		],
		'Sees rules only, never a case'
	)
]);

// Targets by label, or `parent / label` where a label repeats: [address under /offboarding-management/, demo state, role].
// A page sets the role its steps act as (the desks are shared); a step with no target of its own uses the one above it.
const T = 'team-exits';
const X = 'exit-desk';
const D = 'department-desk';
const A = 'approval-desk';
const S = 'exit-settings';
const TARGETS: Record<string, Target> = {
	// Employee
	Overview: ['self-exit-process'],
	Apply: ['self-exit-process/apply'],
	Tracker: ['self-exit-process'],
	'Tracker overview tab': ['self-exit-process?tab=overview'],
	'Tracker needs you tab': ['self-exit-process?tab=needs'],
	'Progress tab': ['self-exit-process?tab=progress'],

	// Supervisor
	'Team Exits': [T],
	'Team needs you tab': [`${T}?tab=needs`],
	'To forward filter': [`${T}?tab=forward`],
	'Exit tasks filter': [`${T}?tab=exit`],
	'Settlement and payment filter': [`${T}?tab=later`],
	'Closed filter': [`${T}?tab=done`],
	'Sales case?': [, 'sup-forward-sales'],
	'Forward to HR': [, 'sup-forward'],
	'Forward to Sales Admin': [, 'sup-forward-sales'],
	'Acknowledge the handover': [, 'sup-handover'],
	'Release the supervisor clearance': [, 'sup-clearance'],
	'Supervisor releases?': [, 'sup-clearance'],
	'Supervisor releases? / Rejected: back to the employee': [, 'sup-rejected'],
	'Report an emergency case (death)': [, 'sup-death'],

	// HR
	'Exit Desk': [X],
	'Create an exit': [`${X}/create`],
	'Inbox tab': [`${X}?tab=inbox`],
	'Department needs you tab': [`${D}?tab=needs`, , 'superadmin'],
	'Department notices': [D, , 'superadmin'],
	'Approval needs you tab': [`${A}?tab=needs`, , 'superadmin'],
	'Approval notices': [A, , 'superadmin'],
	'Accept tab': [`${X}?tab=accept`],
	'Exit tasks tab': [`${X}?tab=exit`],
	'Top Sheet tab': [`${X}?tab=topsheet`],
	'Returned tab': [`${X}?tab=returned`],
	'Close tab': [`${X}?tab=close`],
	'Accept, hold or reject?': [, 'hr-accept'],
	'Accept: set last day and notice decision': [, 'hr-accept'],
	'Hold: reason shown to the employee': [, 'hr-hold'],
	'Reject: case closes': [, 'hr-reject'],
	'Run the exit interview': [, 'hr-interview'],
	'Everything released?': [, 'hr-gate'],
	'No: Top Sheet locked': [, 'hr-gate'],
	'Grant a gate exception': [, 'hr-gate'],
	'Publish the Top Sheet': [, 'hr-topsheet'],
	'Net payable negative?': [, 'hr-recoverable'],
	'Decide the recovery': [, 'hr-recoverable'],
	'File returned or rejected?': [, 'hr-returned'],
	'Returned: fix and resubmit': [, 'hr-returned'],
	'Rejected: publish a new Top Sheet version': [, 'hr-file-rejected'],
	'Sign as Head of HR': [, 'hr-sign'],
	'Close the case': [, 'hr-close'],
	'Issue the experience certificate': [, 'hr-certificate'],
	'Decide the withdrawal': [, 'hr-withdrawal'],
	'Acknowledge a correction': [, 'hr-correction'],

	// Departments
	Admin: [D, , 'admin'],
	Store: [D, , 'store'],
	Canteen: [D, , 'canteen'],
	AEFPS: [D, , 'aefps'],
	Legal: [D, , 'legal'],
	IT: [D, , 'it'],
	'Release the IT clearance': [, 'it-release'],
	'IT releases?': [, 'it-release'],
	Accounts: [D, , 'accounts'],
	'Accounts / Clearances tab': [`${D}?tab=clear`],
	'Payments tab': [`${D}?tab=pay`],
	'State dues and release the clearance': [, 'acct-clearance'],
	'Accounts releases?': [, 'acct-clearance'],
	'Pay or recover?': [, 'acct-pay'],
	'Record the payment': [, 'acct-pay'],
	'Raise a recovery': [, 'acct-recover'],
	'RSM / ASM': [D, , 'rsm'],
	'Verify the distributor letter': [, 'rsm-verify'],
	'Sales Admin': [D, , 'salesAdmin'],
	'Signatures tab': [`${D}?tab=route`],
	'Sales Admin / Clearances tab': [`${D}?tab=clear`],
	'Record the Unit Director and Sales Head signatures': [, 'sa-sign'],
	'Send the original to HR': [, 'sa-sign'],
	'Release the Sales clearance': [, 'sa-release'],

	// Approvers
	IAC: [A, , 'iac'],
	'IAC decides': [, 'iac-pending'],
	'IAC decides / Returned to HR with a comment': [, 'iac-returned'],
	'IAC decides / Rejected with a reason': [, 'iac-rejected'],
	'Head of IAC': [A, , 'headIac'],
	'Head of IAC decides': [, 'hiac-pending'],
	CFO: [A, , 'cfo'],
	'CFO decides': [, 'cfo-pending'],
	'CFO decides / Signed: step done when Head of HR signs too': [, 'cfo-signed'],
	GCPO: [A, , 'gcpo'],
	'GCPO decides': [, 'gcpo-pending'],
	'Overdue tab': [`${A}?tab=overdue`],

	// Super Admin
	'Every desk': [D, , 'superadmin'],
	'Admin Overview': ['admin-overview', , 'superadmin'],
	'Admin pipeline tab': ['admin-overview?tab=pipeline', , 'superadmin'],
	'Admin clearances tab': ['admin-overview?tab=clearances', , 'superadmin'],
	'Admin exit interview tab': ['admin-overview?tab=interview', , 'superadmin'],
	'Admin attrition tab': ['admin-overview?tab=attrition', , 'superadmin'],
	Reports: ['reports', , 'superadmin'],
	'Report catalogue': ['reports', , 'superadmin'],

	// System Admin
	'Exit Settings': [S],
	'Notice rules tab': [`${S}?tab=notice`],
	'SLAs tab': [`${S}?tab=sla`],
	'Escalation tab': [`${S}?tab=escalation`],
	'Benefits and settlement tab': [`${S}?tab=benefits`],
	'Delegation of Authority tab': [`${S}?tab=approvals`],
	'Clearance checklists tab': [`${S}?tab=checklists`],
	'Exit interview tab': [`${S}?tab=interview`],
	'Templates tab': [`${S}?tab=templates`]
};
const PANEL_ROLES = { Employee: 'employee', Supervisor: 'supervisor', HR: 'hr', 'Super Admin': 'superadmin', 'System Admin': 'sysadmin' };

// Hand-overs between flows: a step here starts or feeds a step for another role. Keys as in TARGETS.
const HANDOVERS: [string, string, string][] = [
	['Pick a chart bar', 'Filter and sort a report', 'Opens the report filtered'],
	['Submit the resignation', 'Sales case?', 'Reaches the supervisor'],
	['Forward to HR', 'Accept, hold or reject?', 'Case goes to HR'],
	['Forward to Sales Admin', 'Record the Unit Director and Sales Head signatures', 'Original goes to Sales Admin'],
	['Send the original to HR', 'Accept, hold or reject?', 'Case goes to HR'],
	['Accept: set last day and notice decision', 'Release the supervisor clearance', 'Clearance opens'],
	['Accept: set last day and notice decision', 'Release the IT clearance', 'Clearance opens'],
	['Accept: set last day and notice decision', 'State dues and release the clearance', 'Clearance opens'],
	['Accept: set last day and notice decision', 'Work the Admin checklist', 'Clearance opens'],
	['Accept: set last day and notice decision', 'Work the Store checklist', 'Clearance opens'],
	['Accept: set last day and notice decision', 'Work the Canteen checklist', 'Clearance opens'],
	['Accept: set last day and notice decision', 'Work the AEFPS checklist', 'Clearance opens'],
	['Accept: set last day and notice decision', 'Work the Legal checklist', 'Clearance opens'],
	['Clearance checklists tab', 'Each clearance gets its checklist', "The admin's lists are copied"],
	['Work the Admin checklist', 'Still to return or settle', 'Open items show to the employee'],
	['Exit interview tab', 'Answer the exit interview', "The route's questions are copied"],
	['Answer the exit interview', 'Run the exit interview', 'Answers go to HR'],
	['Hand over and sign the clearance form', 'Acknowledge the handover', 'Waits for the supervisor'],
	['Attach the distributor letter', 'Verify the distributor letter', 'Waits for RSM / ASM'],
	['Verified: release the RSM clearance', 'Release the Sales clearance', 'Sales Admin is next'],
	['Supervisor releases? / Rejected: back to the employee', 'Fix a rejected clearance', 'Employee sees the comment'],
	['Cleared with dues: damage value goes to the Top Sheet', 'Publish the Top Sheet', 'Damage becomes a deduction'],
	['Accounts releases? / Cleared with dues: goes to the Top Sheet', 'Publish the Top Sheet', 'Dues become deductions'],
	['Report what HR should correct', 'Acknowledge a correction', 'Request goes to HR'],
	['Publish the Top Sheet', 'IAC decides', 'File goes to IAC'],
	['IAC decides', 'Head of IAC decides', 'Next in the chain'],
	['Head of IAC decides', 'CFO decides', 'Goes to Head of HR and CFO'],
	['Head of IAC decides', 'Sign as Head of HR', 'Goes to Head of HR and CFO'],
	['CFO decides', 'GCPO decides', 'Next in the chain'],
	['GCPO decides', 'Pay or recover?', 'Payment instruction'],
	['IAC decides / Returned to HR with a comment', 'Returned: fix and resubmit', 'Waits in HR’s Returned tab'],
	['IAC decides / Rejected with a reason', 'Rejected: publish a new Top Sheet version', 'HR must publish a new version'],
	['Record the payment', 'Close the case', 'Payment done'],
	['Raise a recovery', 'Close the case', 'Recovery noted'],
	['Close the case', 'Request an experience certificate', 'Employee can ask'],
	['Request an experience certificate', 'Issue the experience certificate', 'Request goes to HR'],
	['Ask HR to withdraw', 'Decide the withdrawal', 'Request goes to HR'],
	['Notice days by job type', 'Accept: set last day and notice decision', 'Notice rule applies'],
	['Set lane order, signers and minimum net', 'IAC decides', 'Defines the chain']
];

/** What the shared MindMap draws: the tree with targets and demo states filled in, and the hand-overs between flows */
export const OFFBOARDING = buildMap(ROOT, { name: 'Offboarding', base: '/offboarding-management/', targets: TARGETS, panelRoles: PANEL_ROLES, handovers: HANDOVERS });
