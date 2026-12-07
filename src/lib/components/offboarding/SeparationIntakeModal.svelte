<script lang="ts">
	import { X, UserMinus, Calendar, Building2, Briefcase, DollarSign, ShieldAlert, CheckCircle2 } from '@lucide/svelte';
	import type { SeparationType, NewSeparationFormData, Route } from '$lib/data/offboardingMockData';
	import { INVOLUNTARY_TYPES, routeFromJobstation } from '$lib/data/offboardingSteps';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		onSubmit: (data: NewSeparationFormData) => void;
	}

	let { isOpen, onClose, onSubmit }: Props = $props();

	let name = $state('');
	let employeeCode = $state('');
	let designation = $state('');
	let department = $state('Human Resources');
	let unit = $state<'AFBL' | 'ADL' | 'AFBLPPS'>('AFBL');
	let separationType = $state<SeparationType>('Resignation');
	let jobstation = $state('');
	let routeOverride = $state<Route | null>(null);
	let route = $derived<Route>(routeOverride ?? routeFromJobstation(jobstation));
	let gradeOverride = $state<boolean | null>(null);
	let managementGrade = $derived(
		gradeOverride ?? /(manager|head|director|\btsm\b|\brsm\b|\basm\b|chief|\bgm\b)/i.test(designation)
	);
	let joiningDate = $state('');
	let nominee = $state('');
	let orderRef = $state('');
	let isDeath = $derived(separationType === 'Death');
	let isInvoluntary = $derived(INVOLUNTARY_TYPES.includes(separationType));
	let lastWorkingDay = $state('');
	let noticePeriodDays = $state(30);
	let basicSalary = $state(45000);
	let grossSalary = $state(70000);
	let earnedLeaveDays = $state(15);
	let personalContact = $state('');
	let remarks = $state('');

	let errorMessage = $state('');

	const departments = [
		'Human Resources',
		'Accounts And Finance',
		'Information Technology',
		'Supply Chain & Procurement',
		'Admin & Logistics',
		'Marketing & Sales',
		'Operations & Factory',
		'Internal Audit & Compliance'
	];

	const separationTypes: SeparationType[] = [
		'Resignation',
		'Retirement',
		'Termination',
		'Dismissal',
		'Discharge',
		'Death'
	];

	function resetForm() {
		name = '';
		employeeCode = '';
		designation = '';
		department = 'Human Resources';
		unit = 'AFBL';
		separationType = 'Resignation';
		jobstation = '';
		routeOverride = null;
		gradeOverride = null;
		joiningDate = '';
		nominee = '';
		orderRef = '';
		lastWorkingDay = '';
		noticePeriodDays = 30;
		basicSalary = 45000;
		grossSalary = 70000;
		earnedLeaveDays = 15;
		personalContact = '';
		remarks = '';
		errorMessage = '';
	}

	function handleClose() {
		resetForm();
		onClose();
	}

	function handleSubmit(e?: Event) {
		if (e) e.preventDefault();
		const missing: string[] = [];
		if (!name.trim()) missing.push('Name');
		if (!employeeCode.trim()) missing.push('Employee ID');
		if (!designation.trim()) missing.push('Designation');
		if (!separationType) missing.push('Separation type');
		if (!route) missing.push('Route');
		if (!lastWorkingDay) missing.push(isDeath ? 'Date of death' : 'Last working day');
		if (isDeath && !nominee.trim()) missing.push('Nominee / legal heir');
		if (isInvoluntary && !orderRef.trim()) missing.push('Management order reference');
		if (missing.length) {
			errorMessage = `Please fill in all mandatory fields: ${missing.join(', ')}.`;
			return;
		}

		onSubmit({
			name: name.trim(),
			employeeCode: employeeCode.trim(),
			designation: designation.trim(),
			department,
			unit,
			jobstation: jobstation.trim() || `${unit}, Corporate Office`,
			route,
			managementGrade,
			joiningDate: joiningDate ? joiningDate.split('-').reverse().join('/') : undefined,
			separationType,
			lastWorkingDay,
			noticePeriodDays: isDeath ? undefined : Number(noticePeriodDays) || 0,
			nominee: isDeath ? nominee.trim() : undefined,
			orderRef: isInvoluntary ? orderRef.trim() : undefined,
			basicSalary: Number(basicSalary) || 35000,
			grossSalary: Number(grossSalary) || 55000,
			earnedLeaveDays: Number(earnedLeaveDays) || 10,
			personalContact: personalContact.trim() || undefined,
			remarks: remarks.trim() || undefined
		});

		handleClose();
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Escape' && isOpen) {
			handleClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeyDown} />

{#if isOpen}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
		<div
			class="w-full max-w-2xl bg-surface border border-border-default rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
			role="dialog"
			aria-modal="true"
		>
			<!-- Header -->
			<div class="p-5 border-b border-border-default flex items-center justify-between bg-surface-alt/40 shrink-0">
				<div class="flex items-center gap-3">
					<div class="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
						<UserMinus class="w-5 h-5" />
					</div>
					<div>
						<h3 class="text-base font-bold text-text-primary">Initiate Employee Separation</h3>
						<p class="text-xs text-text-muted">Register a new offboarding case and trigger clearance workflow</p>
					</div>
				</div>
				<button
					type="button"
					onclick={handleClose}
					class="w-8 h-8 rounded-lg hover:bg-inset text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer"
					aria-label="Close dialog"
				>
					<X class="w-4 h-4" />
				</button>
			</div>

			<!-- Form Content -->
			<form onsubmit={handleSubmit} class="flex-1 overflow-y-auto p-5 space-y-4">
				{#if errorMessage}
					<div class="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
						<ShieldAlert class="w-4 h-4 shrink-0" />
						<span>{errorMessage}</span>
					</div>
				{/if}

				<!-- Section: Employee Information -->
				<div class="space-y-3">
					<h4 class="text-xs font-bold text-text-muted uppercase tracking-wider">Employee Information</h4>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label for="emp-name" class="block text-xs font-bold text-text-primary mb-1">
								Employee Name <span class="text-red-500">*</span>
							</label>
							<input
								id="emp-name"
								type="text"
								bind:value={name}
								placeholder="e.g. Mahfuzur Rahman"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60"
								required
							/>
						</div>

						<div>
							<label for="emp-code" class="block text-xs font-bold text-text-primary mb-1">
								Employee ID / Code <span class="text-red-500">*</span>
							</label>
							<input
								id="emp-code"
								type="text"
								bind:value={employeeCode}
								placeholder="e.g. R942"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60 tabular-nums"
								required
							/>
						</div>

						<div>
							<label for="emp-designation" class="block text-xs font-bold text-text-primary mb-1">
								Designation <span class="text-red-500">*</span>
							</label>
							<input
								id="emp-designation"
								type="text"
								bind:value={designation}
								placeholder="e.g. Senior Software Engineer"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60"
								required
							/>
						</div>

						<div>
							<label for="emp-dept" class="block text-xs font-bold text-text-primary mb-1">
								Department
							</label>
							<select
								id="emp-dept"
								bind:value={department}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all cursor-pointer"
							>
								{#each departments as dept}
									<option value={dept}>{dept}</option>
								{/each}
							</select>
						</div>

						<div>
							<label for="emp-unit" class="block text-xs font-bold text-text-primary mb-1">
								Business Unit
							</label>
							<select
								id="emp-unit"
								bind:value={unit}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all cursor-pointer"
							>
								<option value="AFBL">AFBL — Akij Food & Beverage Ltd</option>
								<option value="ADL">ADL — Akij Dairy Ltd</option>
								<option value="AFBLPPS">AFBLPPS — Akij Plastics & Packaging</option>
							</select>
						</div>

						<div>
							<label for="emp-contact" class="block text-xs font-bold text-text-primary mb-1">
								Personal Contact
							</label>
							<input
								id="emp-contact"
								type="text"
								bind:value={personalContact}
								placeholder="017XXXXXXXX"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60"
							/>
						</div>

						<div>
							<label for="emp-jobstation" class="block text-xs font-bold text-text-primary mb-1">Job Station</label>
							<input
								id="emp-jobstation"
								type="text"
								bind:value={jobstation}
								placeholder="e.g. AFBL, Factory · ADL, Dhaka Depot"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60"
							/>
						</div>

						<div>
							<label for="emp-route" class="block text-xs font-bold text-text-primary mb-1">
								Clearance Route <span class="text-red-500">*</span>
							</label>
							<select
								id="emp-route"
								value={route}
								onchange={(e) => (routeOverride = e.currentTarget.value as Route)}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all cursor-pointer"
							>
								<option value="Corporate">Corporate (form 9.1)</option>
								<option value="Factory">Factory (form 9.2)</option>
								<option value="Sales">Sales force (form 9.3)</option>
							</select>
							<p class="text-[10px] text-text-muted mt-1">{routeOverride ? 'Set manually' : 'Suggested from job station'}</p>
						</div>

						<div>
							<label for="emp-joining" class="block text-xs font-bold text-text-primary mb-1">Joining Date</label>
							<input
								id="emp-joining"
								type="date"
								bind:value={joiningDate}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all"
							/>
						</div>

						<label class="flex items-start gap-2.5 sm:col-span-2 cursor-pointer">
							<input
								type="checkbox"
								checked={managementGrade}
								onchange={(e) => (gradeOverride = e.currentTarget.checked)}
								class="mt-0.5 w-4 h-4 accent-[var(--primary)]"
							/>
							<span class="text-xs">
								<span class="font-bold text-text-primary">Management / Sales TSM & above</span>
								<span class="block text-[11px] text-text-muted">Handover-takeover form required (SOP 6.1.2)</span>
							</span>
						</label>
					</div>
				</div>

				<!-- Section: Separation Details -->
				<div class="space-y-3 pt-2 border-t border-border-subtle">
					<h4 class="text-xs font-bold text-text-muted uppercase tracking-wider">Separation Parameters</h4>
					<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
						<div>
							<label for="sep-type" class="block text-xs font-bold text-text-primary mb-1">
								Separation Type
							</label>
							<select
								id="sep-type"
								bind:value={separationType}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all cursor-pointer"
							>
								{#each separationTypes as st}
									<option value={st}>{st}</option>
								{/each}
							</select>
						</div>

						<div>
							<label for="last-day" class="block text-xs font-bold text-text-primary mb-1">
								{isDeath ? 'Date of Death' : 'Requested Last Working Day'} <span class="text-red-500">*</span>
							</label>
							<input
								id="last-day"
								type="date"
								bind:value={lastWorkingDay}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all"
								required
							/>
						</div>

						{#if !isDeath}
						<div>
							<label for="notice-period" class="block text-xs font-bold text-text-primary mb-1">
								Notice Period (Days)
							</label>
							<input
								id="notice-period"
								type="number"
								min="0"
								max="180"
								bind:value={noticePeriodDays}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all"
							/>
						</div>
						{/if}
					</div>
					{#if isDeath}
						<div>
							<label for="sep-nominee" class="block text-xs font-bold text-text-primary mb-1">
								Nominee / Legal Heir (payee) <span class="text-red-500">*</span>
							</label>
							<input
								id="sep-nominee"
								type="text"
								bind:value={nominee}
								placeholder="e.g. Mst. Rokeya Begum (Spouse)"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60"
							/>
							<p class="text-[10px] text-text-muted mt-1">Notice period and exit interview are skipped for a death case (SOP 6.2).</p>
						</div>
					{:else if isInvoluntary}
						<div>
							<label for="sep-order" class="block text-xs font-bold text-text-primary mb-1">
								Management Order Reference <span class="text-red-500">*</span>
							</label>
							<input
								id="sep-order"
								type="text"
								bind:value={orderRef}
								placeholder="e.g. MGT/ORD/2026/114"
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60"
							/>
						</div>
					{/if}
				</div>

				<!-- Section: Salary & Accruals -->
				<div class="space-y-3 pt-2 border-t border-border-subtle">
					<h4 class="text-xs font-bold text-text-muted uppercase tracking-wider">Salary & Accruals for Settlement</h4>
					<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
						<div>
							<label for="basic-sal" class="block text-xs font-bold text-text-primary mb-1">
								Basic Salary (৳)
							</label>
							<input
								id="basic-sal"
								type="number"
								min="0"
								bind:value={basicSalary}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all"
							/>
						</div>

						<div>
							<label for="gross-sal" class="block text-xs font-bold text-text-primary mb-1">
								Gross Salary (৳)
							</label>
							<input
								id="gross-sal"
								type="number"
								min="0"
								bind:value={grossSalary}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all"
							/>
						</div>

						<div>
							<label for="leave-days" class="block text-xs font-bold text-text-primary mb-1">
								Earned Leave Balance (Days)
							</label>
							<input
								id="leave-days"
								type="number"
								min="0"
								max="90"
								bind:value={earnedLeaveDays}
								class="w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all"
							/>
						</div>
					</div>
				</div>

				<!-- Remarks -->
				<div class="space-y-1 pt-2 border-t border-border-subtle">
					<label for="intake-remarks" class="block text-xs font-bold text-text-primary">
						Handover & Intake Remarks
					</label>
					<textarea
						id="intake-remarks"
						rows="2"
						bind:value={remarks}
						placeholder="Optional notes regarding handover, reason for separation, or immediate asset checklist..."
						class="w-full p-2.5 text-xs bg-inset border border-border-default rounded-lg text-text-primary focus:outline-none focus:ring-1.5 focus:ring-primary focus:border-primary transition-all placeholder:text-text-muted/60 resize-none"
					></textarea>
				</div>
			</form>

			<!-- Footer -->
			<div class="p-4 border-t border-border-default flex items-center justify-end gap-2.5 bg-surface-alt/30 shrink-0">
				<button
					type="button"
					onclick={handleClose}
					class="h-9 px-4 rounded-lg border border-border-default hover:bg-inset text-xs font-bold text-text-secondary transition-colors cursor-pointer"
				>
					Cancel
				</button>
				<button
					type="button"
					onclick={handleSubmit}
					class="h-9 px-4 rounded-lg bg-primary hover:bg-primary-strong active:bg-primary-pressed text-white text-xs font-bold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
				>
					<CheckCircle2 class="w-4 h-4" />
					Register Separation Case
				</button>
			</div>
		</div>
	</div>
{/if}
