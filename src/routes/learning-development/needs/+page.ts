// Training Needs moved into the Training Needs Analysis page (ld-tna-one-page); old links land on the matching view
import { redirect } from '@sveltejs/kit';
import { legacyNeeds } from '$lib/data/learning-development/tna/workspace';

export const load = ({ url }) => redirect(307, `/learning-development/tna${legacyNeeds(url.searchParams)}`);
