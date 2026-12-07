// My Requests moved into a pop-up on Courses & Trainings (ld-requests-popup); old links open it
import { redirect } from '@sveltejs/kit';

export const load = () => redirect(307, '/learning-development/learn/courses?show=requests');
