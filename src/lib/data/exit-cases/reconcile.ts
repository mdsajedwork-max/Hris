// After the System Admin changes the Delegation of Authority, open files follow it from the step they have not
// yet reached; signed steps are never changed.
import { reconcileChain } from '../self-exit/lifecycle/lanes';
import { registry } from './registry.svelte';

export function reconcileOpenFiles() {
	for (const c of registry.cases) registry.act(c.ownerId, (r) => reconcileChain(r));
}
