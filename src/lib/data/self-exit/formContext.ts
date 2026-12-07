// Lets the three step components work for the employee's own form and for HR's on-behalf form without copies.
import { getContext, setContext } from 'svelte';
import { resignation, type ResignationForm } from './form.svelte';

const KEY = Symbol('resignation-form');

/** Call in a page or layout script to give its steps a different form than the employee's */
export const provideResignation = (form: ResignationForm) => setContext(KEY, form);

/** Call in a step component script; falls back to the employee's own form */
export const useResignation = (): ResignationForm => getContext<ResignationForm | undefined>(KEY) ?? resignation;
