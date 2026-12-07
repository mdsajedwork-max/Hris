// The learner Library moved into Courses & Trainings (ld-learn-explore); old links land on the matching view
import { redirect } from '@sveltejs/kit';

const TO: Record<string, string> = { notices: 'show=notices', faq: 'show=help' };

export const load = ({ url }) => redirect(307, `/learning-development/learn/courses?${TO[url.searchParams.get('tab') ?? ''] ?? 'tab=explore&view=materials'}`);
