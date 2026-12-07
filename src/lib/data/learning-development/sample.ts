// Back to the L&D sample data: every store, in dependency order. The dev simulator's Reset (after a confirm) and the demo guide's end (ld-demo-guide).
import { attendanceStore } from './attendance/store.svelte';
import { certificateStore } from './certificates/store.svelte';
import { engagementStore } from './engagement/store.svelte';
import { libraryStore } from './library/store.svelte';
import { progressStore } from './progress/store.svelte';
import { requestStore } from './requests/store.svelte';
import { cycleStore } from './tna/cycles.svelte';
import { trainingStore } from './training/store.svelte';

export function resetLdSample() {
	trainingStore.reset();
	attendanceStore.reset();
	progressStore.reset();
	certificateStore.reset();
	libraryStore.reset();
	requestStore.reset();
	engagementStore.reset();
	// After the catalogue: the sample cycle and MDPs are built from it
	cycleStore.reset();
}
