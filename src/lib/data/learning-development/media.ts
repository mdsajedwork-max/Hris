// Uploaded videos and thumbnails, kept in the browser's own database (IndexedDB) so they survive reloads.
// localStorage is far too small for video. This is the seam a real upload API replaces later.

const DB = 'ld-media';
const STORE = 'files';

let opening: Promise<IDBDatabase> | null = null;
const urls = new Map<string, string>();

function db(): Promise<IDBDatabase> {
	opening ??= new Promise((resolve, reject) => {
		const req = indexedDB.open(DB, 1);
		req.onupgradeneeded = () => req.result.createObjectStore(STORE);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
	return opening;
}

async function run<T>(mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
	const tx = (await db()).transaction(STORE, mode);
	const req = op(tx.objectStore(STORE));
	return new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve(req.result);
		tx.onerror = tx.onabort = () => reject(tx.error ?? req.error);
	});
}

/** Stores a file and returns its key. Rejects when the browser is out of storage. */
export async function putFile(blob: Blob): Promise<string> {
	const id = `f-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
	await run('readwrite', (s) => s.put(blob, id));
	return id;
}

/** An object URL for a stored file (cached), or '' when it is missing */
export async function getUrl(id: string): Promise<string> {
	const cached = urls.get(id);
	if (cached) return cached;
	try {
		const blob = await run<Blob | undefined>('readonly', (s) => s.get(id));
		if (!blob) return '';
		const url = URL.createObjectURL(blob);
		urls.set(id, url);
		return url;
	} catch {
		return '';
	}
}

export async function deleteFile(id: string) {
	const url = urls.get(id);
	if (url) URL.revokeObjectURL(url);
	urls.delete(id);
	try {
		await run('readwrite', (s) => s.delete(id));
	} catch {
		// Already gone or storage blocked: nothing to clean up
	}
}
