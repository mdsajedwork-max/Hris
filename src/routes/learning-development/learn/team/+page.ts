import { redirect } from '@sveltejs/kit';

// Team MDPs is now the Team tab of the MDP page (ld-mdp-page); old links keep their case and cycle
export const load = ({ url }) => {
	const q = new URLSearchParams({ tab: 'team' });
	for (const k of ['case', 'cycle', 'status', 'show']) if (url.searchParams.has(k)) q.set(k, url.searchParams.get(k)!);
	redirect(307, `/learning-development/learn/mdp?${q}`);
};
