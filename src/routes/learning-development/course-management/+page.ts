// The Course Builder is now the Content step of the course editor (ld-course-editor); old links land there, or on the catalogue
import { redirect } from '@sveltejs/kit';

export const load = ({ url }) => {
	const id = url.searchParams.get('course');
	redirect(307, id ? `/learning-development/create-plan-training/create?edit=${id}&step=content` : '/learning-development/create-plan-training');
};
