// The acting person's learning, read from the stores. Call inside $derived so it follows store changes.
import { todayIso } from '../../offboardingDates';
import { certificateStore } from '../certificates/store.svelte';
import { EMPLOYEES } from '../employees';
import { ldRole } from '../role.svelte';
import { trainingStore } from '../training/store.svelte';
import { myEnrollments } from './learner';
import type { Data } from './metrics';
import { progressStore } from './store.svelte';

export function me() {
	const today = todayIso();
	const data: Data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today };
	return {
		today,
		data,
		mine: myEnrollments(data, ldRole.personId),
		certs: certificateStore.certs.filter((c) => c.employeeId === ldRole.personId)
	};
}
