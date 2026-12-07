// Knowledge Library items and categories, kept in local storage; uploaded files and images live in the media store.
import { nowIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { deleteFile } from '../media';
import { ACTOR } from '../training/types';
import { seedLibraryCategories, seedLibraryItems } from './seed';
import type { LibraryCategory, LibraryItem } from './types';

const KEY = 'ld-library-v2';

interface Stored {
	items: LibraryItem[];
	categories: LibraryCategory[];
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** Stored files an item refers to */
const filesOf = (i: LibraryItem) => [i.imageId, i.attachment?.kind === 'file' ? i.attachment.fileId : undefined].filter((x): x is string => !!x);

class LibraryStore {
	items = $state<LibraryItem[]>([]);
	categories = $state<LibraryCategory[]>([]);
	ready = $state(false);

	load() {
		const d = readJson<Stored>(KEY);
		// Missing or malformed storage falls back to the seed
		const ok = d && Array.isArray(d.items) && Array.isArray(d.categories);
		this.items = ok ? d.items : seedLibraryItems();
		this.categories = ok ? d.categories : seedLibraryCategories();
		this.ready = true;
	}

	/** Dev simulator: back to the sample library */
	reset() {
		for (const i of this.items) filesOf(i).forEach(deleteFile);
		writeJson(KEY, null);
		this.load();
	}

	private save() {
		writeJson(KEY, $state.snapshot({ items: this.items, categories: this.categories }));
	}

	byId = (id: string) => this.items.find((i) => i.id === id);
	categoryName = (id: string) => this.categories.find((c) => c.id === id)?.name ?? '—';

	/** Removes stored files the given item no longer uses, unless another item still does */
	private dropUnused(ids: string[]) {
		const used = new Set(this.items.flatMap(filesOf));
		for (const f of ids) if (!used.has(f)) deleteFile(f);
	}

	/** Adds (no id) or replaces an item; returns its id */
	saveItem(item: Omit<LibraryItem, 'id' | 'updatedBy' | 'updatedAt'> & { id?: string }): string {
		const at = nowIso();
		const i = item.id ? this.items.findIndex((x) => x.id === item.id) : -1;
		const before = i >= 0 ? filesOf($state.snapshot(this.items[i]) as LibraryItem) : [];
		const id = i >= 0 ? this.items[i].id : uid('li');
		const next: LibraryItem = { ...item, id, updatedBy: ACTOR, updatedAt: at };
		if (i >= 0) this.items[i] = next;
		else this.items.push(next);
		this.save();
		this.dropUnused(before);
		return id;
	}

	setStatus(id: string, status: LibraryItem['status']) {
		const i = this.byId(id);
		if (!i || i.status === status) return;
		i.status = status;
		i.updatedBy = ACTOR;
		i.updatedAt = nowIso();
		this.save();
	}

	deleteItem(id: string) {
		const i = this.byId(id);
		if (!i) return;
		const files = filesOf($state.snapshot(i) as LibraryItem);
		this.items = this.items.filter((x) => x.id !== id);
		this.save();
		this.dropUnused(files);
	}

	// --- Library categories (FR-7.1) -------------------------------------------------------

	categoryUse = (id: string) => this.items.filter((i) => i.categoryId === id).length;

	addCategory(name: string): string | void {
		if (!name.trim()) return 'Enter a name';
		if (this.categories.some((c) => sameName(c.name, name))) return 'A category with this name exists';
		this.categories.push({ id: uid('lc'), name: name.trim(), active: true });
		this.save();
	}

	renameCategory(id: string, name: string): string | void {
		if (!name.trim()) return 'Enter a name';
		if (this.categories.some((c) => c.id !== id && sameName(c.name, name))) return 'A category with this name exists';
		const c = this.categories.find((x) => x.id === id);
		if (c) c.name = name.trim();
		this.save();
	}

	toggleCategory(id: string) {
		const c = this.categories.find((x) => x.id === id);
		if (c) c.active = !c.active;
		this.save();
	}

	deleteCategory(id: string): string | void {
		const n = this.categoryUse(id);
		if (n) return `In use by ${n} item${n === 1 ? '' : 's'}; the category cannot be deleted`;
		this.categories = this.categories.filter((c) => c.id !== id);
		this.save();
	}
}

export const libraryStore = new LibraryStore();
