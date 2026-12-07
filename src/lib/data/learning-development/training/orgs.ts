// Stand-in for the NEOS HRIS organization master (FR-11.1); replaced once that master exists
export const ORGS = [
	{ id: 'avg-corporate', name: 'Akij Venture Group — Corporate' },
	{ id: 'neoscoder', name: 'NeosCoder Limited' },
	{ id: 'factory', name: 'Factory Operations' },
	{ id: 'sales', name: 'Sales & Distribution' }
];

export const orgName = (id: string) => ORGS.find((o) => o.id === id)?.name ?? id;
