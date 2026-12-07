// TNA Cycles moved into the Training Needs Analysis page (ld-tna-one-page); old links land on the same cycle and view
import { redirect } from '@sveltejs/kit';
import { legacyCycles } from '$lib/data/learning-development/tna/workspace';

export const load = ({ url }) => redirect(307, `/learning-development/tna${legacyCycles(url.searchParams)}`);
