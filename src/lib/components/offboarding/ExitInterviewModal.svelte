<script lang="ts">
	import { X, CheckCircle2, Star, MessageSquareQuote, ShieldAlert } from '@lucide/svelte';
	import type { ExitInterviewData, SeparationRecord } from '$lib/data/offboardingMockData';
	import { todayIso } from '$lib/data/offboardingDates';

	interface Props {
		isOpen: boolean;
		record: SeparationRecord;
		onClose: () => void;
		onSubmit: (data: ExitInterviewData) => void;
	}

	let { isOpen, record, onClose, onSubmit }: Props = $props();

	let reason = $state('');
	let cultureRating = $state(0);
	let supervisorRating = $state(0);
	let handoverStatus = $state('Yes, fully documented and signed');
	let feedbackText = $state('');
	let medium = $state<ExitInterviewData['medium']>('Face-to-face');
	let interviewDate = $state(todayIso());
	let conductedBy = $state('');
	let isSubmitted = $state(false);
	let validationError = $state('');

	function handleClose() {
		validationError = '';
		onClose();
	}

	function handleSubmit() {
		if (!reason) {
			validationError = 'Please select a primary reason for leaving.';
			return;
		}
		if (!interviewDate || !conductedBy.trim()) {
			validationError = 'Please record the interview date and who conducted it (SOP 6.1.4).';
			return;
		}
		if (cultureRating === 0 || supervisorRating === 0) {
			validationError = 'Please provide culture and supervisor ratings.';
			return;
		}

		isSubmitted = true;
		setTimeout(() => {
			onSubmit({ medium, date: interviewDate, conductedBy: conductedBy.trim() });
			isSubmitted = false;
			handleClose();
		}, 400);
	}
</script>

{#if isOpen}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
		<div
			class="w-full max-w-xl bg-surface border border-border-default rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
			role="dialog"
			aria-modal="true"
		>
			<!-- Header -->
			<div class="p-5 border-b border-border-default flex items-center justify-between bg-surface-alt/40">
				<div class="flex items-center gap-3">
					<div class="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
						<MessageSquareQuote class="w-5 h-5" />
					</div>
					<div>
						<h3 class="text-base font-bold text-text-primary">Mandatory Exit Interview Form</h3>
						<p class="text-xs text-text-muted">Clause 3.3 · 6.1.4 · Appendix {record.route === 'Sales' ? '9.5 (Sales)' : '9.4 (Corporate)'}</p>
					</div>
				</div>
				<button
					type="button"
					onclick={handleClose}
					class="w-8 h-8 rounded-lg hover:bg-inset text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer"
					aria-label="Close"
				>
					<X class="w-4 h-4" />
				</button>
			</div>

			<!-- Form Content -->
			<div class="p-5 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
				<!-- Employee Summary Pill -->
				<div class="p-3 rounded-lg bg-inset/70 border border-border-default flex items-center justify-between text-xs">
					<div>
						<span class="font-bold text-text-primary">{record.name}</span>
						<span class="text-text-muted"> ({record.employeeCode})</span>
					</div>
					<span class="text-text-secondary">{record.department} • {record.unit}</span>
				</div>

				{#if validationError}
					<div class="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
						<ShieldAlert class="w-4 h-4 shrink-0" />
						<span>{validationError}</span>
					</div>
				{/if}

				<!-- Interview record (SOP 6.1.4): medium, date, interviewer -->
				<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
					<label class="block space-y-1.5">
						<span class="block font-bold text-text-primary">Medium <span class="text-red-500">*</span></span>
						<select bind:value={medium} class="w-full h-9 px-3 rounded-lg border border-border-default bg-surface text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer">
							<option value="Face-to-face">Face-to-face</option>
							<option value="Online">Online</option>
							<option value="Phone">Phone call</option>
						</select>
					</label>
					<label class="block space-y-1.5">
						<span class="block font-bold text-text-primary">Date <span class="text-red-500">*</span></span>
						<input type="date" bind:value={interviewDate} class="w-full h-9 px-3 rounded-lg border border-border-default bg-surface text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
					</label>
					<label class="block space-y-1.5">
						<span class="block font-bold text-text-primary">Conducted by <span class="text-red-500">*</span></span>
						<input bind:value={conductedBy} placeholder="HR interviewer" class="w-full h-9 px-3 rounded-lg border border-border-default bg-surface text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
					</label>
				</div>

				<!-- Question 1: Primary Reason -->
				<div class="space-y-1.5">
					<label for="primary-reason-select" class="block font-bold text-text-primary">
						1. Primary Reason for Leaving AVG <span class="text-red-500">*</span>
					</label>
					<select
						id="primary-reason-select"
						bind:value={reason}
						class="w-full h-9 px-3 rounded-lg border border-border-default bg-surface text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
					>
						<option value="" disabled selected>Select primary reason for separation...</option>
						<option value="Better Career Opportunity / Compensation">Better Career Opportunity / Compensation</option>
						<option value="Relocation / Personal Reasons">Relocation / Personal Reasons</option>
						<option value="Higher Education">Higher Education</option>
						<option value="Health / Family Commitments">Health / Family Commitments</option>
						<option value="Career Shift / New Industry">Career Shift / New Industry</option>
						<option value="Retirement / End of Service">Retirement / End of Service</option>
					</select>
				</div>

				<!-- Question 2: Culture Rating -->
				<div class="space-y-1.5">
					<span class="block font-bold text-text-primary">
						2. Organizational Culture & Environment Rating (1 - 5) <span class="text-red-500">*</span>
					</span>
					<div class="flex items-center gap-2">
						{#each [1, 2, 3, 4, 5] as star}
							<button
								type="button"
								onclick={() => { cultureRating = star; validationError = ''; }}
								class="h-9 px-3.5 rounded-lg border text-xs font-bold transition-all cursor-pointer {cultureRating === star
									? 'bg-primary text-white border-primary shadow-xs'
									: 'border-border-default hover:bg-inset text-text-secondary'}"
							>
								{star} ★
							</button>
						{/each}
					</div>
				</div>

				<!-- Question 3: Supervisor Support -->
				<div class="space-y-1.5">
					<span class="block font-bold text-text-primary">
						3. Direct Supervisor Guidance & Support (1 - 5) <span class="text-red-500">*</span>
					</span>
					<div class="flex items-center gap-2">
						{#each [1, 2, 3, 4, 5] as star}
							<button
								type="button"
								onclick={() => { supervisorRating = star; validationError = ''; }}
								class="h-9 px-3.5 rounded-lg border text-xs font-bold transition-all cursor-pointer {supervisorRating === star
									? 'bg-primary text-white border-primary shadow-xs'
									: 'border-border-default hover:bg-inset text-text-secondary'}"
							>
								{star} ★
							</button>
						{/each}
					</div>
				</div>

				<!-- Question 4: Handover Status -->
				<div class="space-y-1.5">
					<label for="handover-status-select" class="block font-bold text-text-primary">4. Handover-Takeover Documentation Status</label>
					<select
						id="handover-status-select"
						bind:value={handoverStatus}
						class="w-full h-9 px-3 rounded-lg border border-border-default bg-surface text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
					>
						<option value="Yes, fully documented and signed">Yes, fully documented and signed (Verified)</option>
						<option value="Partially completed">Partially completed (In Progress)</option>
						<option value="Pending supervisor review">Pending supervisor review</option>
					</select>
				</div>

				<!-- Question 5: Constructive Feedback -->
				<div class="space-y-1.5">
					<label for="feedback-text-area" class="block font-bold text-text-primary">5. Constructive Suggestions for Workplace Improvement</label>
					<textarea
						id="feedback-text-area"
						bind:value={feedbackText}
						rows="3"
						placeholder="Optional feedback for HR and management..."
						class="w-full p-2.5 rounded-lg border border-border-default bg-surface text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs resize-none"
					></textarea>
				</div>
			</div>

			<!-- Footer -->
			<div class="p-4 border-t border-border-default bg-surface-alt/30 flex items-center justify-end gap-2.5">
				<button
					type="button"
					onclick={handleClose}
					class="h-9 px-4 rounded-lg border border-border-default hover:bg-inset text-text-secondary text-xs font-semibold transition-colors cursor-pointer"
				>
					Cancel
				</button>
				<button
					type="button"
					onclick={handleSubmit}
					disabled={isSubmitted}
					class="h-9 px-4 rounded-lg bg-primary hover:bg-primary-strong active:bg-primary-pressed text-white text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
				>
					{#if isSubmitted}
						<CheckCircle2 class="w-4 h-4 animate-spin" />
						Saving...
					{:else}
						<CheckCircle2 class="w-4 h-4" />
						Submit Exit Interview
					{/if}
				</button>
			</div>
		</div>
	</div>
{/if}
