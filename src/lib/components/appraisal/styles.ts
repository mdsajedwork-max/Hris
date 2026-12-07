// Shared field classes following the design system (A10 text input / A16 textarea)
const fieldBase =
	'w-full bg-surface dark:bg-surface-alt text-sm text-text-primary placeholder:text-text-muted rounded-lg border outline-none transition-all duration-150 disabled:bg-inset disabled:text-text-muted disabled:cursor-not-allowed';

const fieldState = (error: boolean) =>
	error
		? 'border-status-absent focus:ring-3 focus:ring-red-500/20'
		: 'border-border-default hover:border-slate-300 dark:hover:border-slate-600 focus:border-primary focus:ring-3 focus:ring-primary/25';

export const textareaClass = (error = false) =>
	`${fieldBase} ${fieldState(error)} min-h-[88px] px-3.5 py-3 resize-y`;

export const inputClass = (error = false) => `${fieldBase} ${fieldState(error)} h-11 px-3.5`;
