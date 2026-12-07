// Participants moved into Enrollment (ld-enrollment-page); old links land on its tab, keeping their query
import { redirect } from '@sveltejs/kit';

export const load = ({ url }) => {
	const q = new URLSearchParams(url.searchParams);
	if (!q.has('view')) q.set('view', 'participants');
	redirect(307, `/learning-development/enrollment?${q}`);
};
