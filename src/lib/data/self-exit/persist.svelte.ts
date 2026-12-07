// Call from a component's script: saves whenever the value read by `read` changes deeply.
// Used where a form binds straight into store state (handover draft, claims).
export function autoPersist(read: () => unknown, save: () => void) {
	$effect(() => {
		JSON.stringify(read());
		save();
	});
}
