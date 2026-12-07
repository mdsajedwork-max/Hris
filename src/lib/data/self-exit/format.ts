// Display helpers shared by the self-exit components. Pure functions only.

export const money = (n: number) => `৳ ${Math.round(n).toLocaleString('en-US')}`;

export function ago(iso: string): string {
	const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
	if (mins < 1) return 'just now';
	if (mins < 60) return `${mins} min ago`;
	const hrs = Math.round(mins / 60);
	if (hrs < 24) return `${hrs} hr ago`;
	const days = Math.round(hrs / 24);
	return `${days} day${days === 1 ? '' : 's'} ago`;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** '1234567890' -> '******7890' */
export function maskAccount(no: string): string {
	return no.length <= 4 ? no : `${'*'.repeat(no.length - 4)}${no.slice(-4)}`;
}

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function below100(n: number): string {
	return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

function below1000(n: number): string {
	const h = Math.floor(n / 100);
	const rest = n % 100;
	return [h ? `${ONES[h]} Hundred` : '', rest ? below100(rest) : ''].filter(Boolean).join(' ');
}

/** Whole Taka in words using the lakh / crore system: 1250000 -> 'Twelve Lakh Fifty Thousand Taka Only' */
export function amountInWords(amount: number): string {
	const n = Math.abs(Math.round(amount));
	if (n === 0) return 'Zero Taka Only';
	const crore = Math.floor(n / 10_000_000);
	const lakh = Math.floor((n % 10_000_000) / 100_000);
	const thousand = Math.floor((n % 100_000) / 1000);
	const rest = n % 1000;
	const parts = [
		crore ? `${below1000(crore)} Crore` : '',
		lakh ? `${below100(lakh)} Lakh` : '',
		thousand ? `${below100(thousand)} Thousand` : '',
		rest ? below1000(rest) : ''
	].filter(Boolean);
	return `${parts.join(' ')} Taka Only`;
}
