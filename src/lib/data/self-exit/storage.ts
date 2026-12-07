// Guarded localStorage access: storage can be blocked or corrupt, and the app must still render.

export function readJson<T>(key: string): T | null {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch {
		return null;
	}
}

export function writeJson(key: string, value: unknown | null) {
	try {
		if (value == null) localStorage.removeItem(key);
		else localStorage.setItem(key, JSON.stringify(value));
	} catch (err) {
		// Storage can be full or blocked; the app keeps working but nothing is kept, so say so in the console
		console.warn(`Could not save "${key}" to local storage`, err);
	}
}
