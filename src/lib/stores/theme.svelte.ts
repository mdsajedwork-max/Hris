export type Theme = 'light' | 'dark';

export interface AccentPreset {
	name: string;
	primary: string;
	strong: string;
	soft: string;
	softBorder: string;
	disabled: string;
}

export const ACCENT_PRESETS: Record<string, AccentPreset> = {
	Blue: {
		name: 'Blue',
		primary: '#2563EB',
		strong: '#1D4ED8',
		soft: '#EFF6FF',
		softBorder: '#BFDBFE',
		disabled: '#93C5FD'
	},
	Green: {
		name: 'Green',
		primary: '#059669',
		strong: '#047857',
		soft: '#ECFDF5',
		softBorder: '#A7F3D0',
		disabled: '#6EE7B7'
	},
	Purple: {
		name: 'Purple',
		primary: '#8B5CF6',
		strong: '#7C3AED',
		soft: '#F5F3FF',
		softBorder: '#DDD6FE',
		disabled: '#C4B5FD'
	},
	Red: {
		name: 'Red',
		primary: '#EF4444',
		strong: '#DC2626',
		soft: '#FEF2F2',
		softBorder: '#FECACA',
		disabled: '#FCA5A5'
	},
	Orange: {
		name: 'Orange',
		primary: '#F97316',
		strong: '#EA580C',
		soft: '#FFF7ED',
		softBorder: '#FED7AA',
		disabled: '#FDBA74'
	},
	Emerald: {
		name: 'Emerald',
		primary: '#10B981',
		strong: '#059669',
		soft: '#ECFDF5',
		softBorder: '#A7F3D0',
		disabled: '#6EE7B7'
	},
	Cyan: {
		name: 'Cyan',
		primary: '#06B6D4',
		strong: '#0891B2',
		soft: '#ECFEFF',
		softBorder: '#A5F3FC',
		disabled: '#67E8F9'
	},
	Pink: {
		name: 'Pink',
		primary: '#EC4899',
		strong: '#DB2777',
		soft: '#FDF2F8',
		softBorder: '#FBCFE8',
		disabled: '#F9A8D4'
	}
};

class ThemeStore {
	current = $state<Theme>('light');
	accent = $state<string>('Blue');

	constructor() {
		if (typeof window !== 'undefined') {
			const savedTheme = localStorage.getItem('hris_theme') as Theme | null;
			if (savedTheme === 'dark' || savedTheme === 'light') {
				this.current = savedTheme;
			} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
				this.current = 'dark';
			}

			const savedAccent = localStorage.getItem('hris_accent');
			if (savedAccent && ACCENT_PRESETS[savedAccent]) {
				this.accent = savedAccent;
			}

			this.syncDOM();
		}
	}

	toggle() {
		this.setTheme(this.current === 'light' ? 'dark' : 'light');
	}

	setTheme(theme: Theme) {
		this.current = theme;
		if (typeof window !== 'undefined') {
			localStorage.setItem('hris_theme', theme);
			this.syncDOM();
		}
	}

	setAccent(accentName: string) {
		if (ACCENT_PRESETS[accentName]) {
			this.accent = accentName;
			if (typeof window !== 'undefined') {
				localStorage.setItem('hris_accent', accentName);
				this.syncDOM();
			}
		}
	}

	private syncDOM() {
		if (typeof document !== 'undefined') {
			const root = document.documentElement;

			// Sync Dark/Light class
			if (this.current === 'dark') {
				root.classList.add('dark');
			} else {
				root.classList.remove('dark');
			}

			// Sync Accent color CSS variables
			const preset = ACCENT_PRESETS[this.accent] || ACCENT_PRESETS.Blue;
			root.style.setProperty('--primary', preset.primary);
			root.style.setProperty('--primary-strong', preset.strong);
			root.style.setProperty('--primary-soft', this.current === 'dark' ? `rgba(${this.hexToRgb(preset.primary)}, 0.15)` : preset.soft);
			root.style.setProperty('--primary-soft-border', preset.softBorder);
			root.style.setProperty('--primary-disabled', preset.disabled);
		}
	}

	private hexToRgb(hex: string): string {
		const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
		return result
			? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
			: '37, 99, 235';
	}
}

export const themeStore = new ThemeStore();
