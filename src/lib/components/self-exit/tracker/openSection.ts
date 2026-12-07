import { goto } from '$app/navigation';
import { tick } from 'svelte';

/** Switches the tracker to a tab, waits for it to render, then brings a section into view (a plain #hash link
 *  fires before the new tab's sections exist). Progress only carries work still waiting on the employee, so a
 *  section that is not there (done already) is shown on Overview instead. */
export async function openSection(id: string, tab: 'overview' | 'progress' = 'overview') {
	await goto(`?tab=${tab}`, { noScroll: true, keepFocus: true });
	await tick();
	let el = document.getElementById(id);
	if (!el && tab === 'progress') {
		await goto('?tab=overview', { noScroll: true, keepFocus: true });
		await tick();
		el = document.getElementById(id);
	}
	el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
