// The demo guide's two languages (ld-demo-guide-bangla-motion): the bubble's own words and Bangla digits. Only the guide bubble is
// translated; the screens behind it stay in English.
export type Lang = 'en' | 'bn';
export type Both = { en: string; bn: string };

export const UI = {
	next: { en: 'Next', bn: 'পরবর্তী' },
	back: { en: 'Back', bn: 'পেছনে' },
	skip: { en: 'Skip', bn: 'এড়িয়ে যান' },
	finish: { en: 'Finish', bn: 'শেষ করুন' },
	newRole: { en: 'New role', bn: 'নতুন ভূমিকা' },
	done: { en: 'Done', bn: 'সম্পন্ন' },
	// Practice tasks (ld-demo-guide-practice)
	waiting: { en: 'Waiting for you…', bn: 'আপনার অপেক্ষায়…' },
	showMe: { en: 'Show me', bn: 'দেখিয়ে দিন' },
	// The journey (ld-full-journey-guide): the perspective chip, the act picker, and the map tour's way into the journey
	watching: { en: 'Watching as', bn: 'দেখছেন:' },
	jump: { en: 'Jump to an act', bn: 'যেকোনো অ্যাক্টে যান' },
	journey: { en: 'Start the full journey', bn: 'পুরো যাত্রা শুরু করুন' },
	outside: { en: 'Click inside the highlighted area', bn: 'হাইলাইট করা অংশের ভেতরে ক্লিক করুন' }
} satisfies Record<string, Both>;

/** 28 → ২৮ in Bangla */
export const digits = (n: number, lang: Lang) => (lang === 'bn' ? new Intl.NumberFormat('bn-BD', { useGrouping: false }).format(n) : String(n));
export const stepOf = (n: number, total: number, lang: Lang) => (lang === 'bn' ? `ধাপ ${digits(n, lang)} / ${digits(total, lang)}` : `Step ${n} of ${total}`);
/** The practice score on the last step */
export const scoreLine = (n: number, total: number, lang: Lang) =>
	lang === 'bn' ? `${digits(total, lang)}টি কাজের মধ্যে ${digits(n, lang)}টি আপনি নিজে করেছেন` : `You did ${n} of ${total} tasks yourself`;
