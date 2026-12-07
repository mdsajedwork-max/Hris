// Schedule moved onto the Learn dashboard as a calendar (ld-dashboard-calendar); old links land there
import { redirect } from '@sveltejs/kit';

export const load = () => redirect(307, '/learning-development/learn');
