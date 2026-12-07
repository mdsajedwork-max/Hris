// Exams moved into Courses & Trainings as a tab (ld-exams-tab); old links keep their filter (Assigned is now Locked)
import { redirect } from '@sveltejs/kit';

const FILTER: Record<string, string> = { assigned: '&filter=locked', completed: '&filter=completed' };

export const load = ({ url }) => redirect(307, `/learning-development/learn/courses?tab=exams${FILTER[url.searchParams.get('tab') ?? ''] ?? ''}`);
