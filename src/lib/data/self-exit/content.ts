// Employee-facing copy for the overview page. The journey is derived from STAGES so the landing page
// and the tracker can never describe different processes.
import { STAGES } from './stages';

export const HEADS_UP = [
	{ title: 'Notice period applies', text: 'Your last working day depends on your notice period.' },
	{ title: 'Hand over in your last 3 days', text: 'Brief your successor and sign your clearance form in your last three working days.' },
	{ title: 'Return assets, settle dues', text: 'Departments clear you in parallel. Any dues are adjusted in your final settlement.' }
];

export interface JourneyStep {
	title: string;
	description: string;
	owner: string;
}

const RELEASE: JourneyStep = {
	title: 'Release letter',
	description: 'Download your clearance certificate and release letter, and request an experience certificate.',
	owner: 'HR Department'
};

export const journeySteps = (): JourneyStep[] => [...STAGES.map((s) => ({ title: s.label, description: s.text, owner: s.who })), RELEASE];
