<!-- One certificate drawn in its design at a fixed A4-landscape size (1123 x 794 px at 96 dpi); `scale` shrinks it for previews.
	 A printed document, so it keeps fixed colours in dark mode. A revoked certificate carries a watermark. -->
<script lang="ts">
	import { formatDate } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { totalHours, type DesignId } from '$lib/data/learning-development/training/types';
	import type { Certificate } from '$lib/data/learning-development/certificates/types';

	interface Props {
		/** The certificate; omitted for template previews (sample content is shown) */
		c?: Certificate;
		design?: DesignId;
		scale?: number;
	}
	let { c, design, scale = 1 }: Props = $props();

	const W = 1123;
	const H = 794;
	const t = $derived(c ? store.byId(c.trainingId) : undefined);
	const d = $derived(design ?? c?.design ?? 'classic');
	const v = $derived({
		name: c ? (employeeById(c.employeeId)?.name ?? c.employeeId) : 'Farhana Haque',
		course: t?.title ?? 'Code of Conduct Essentials',
		hours: t ? totalHours(t) : 1.5,
		date: c?.issuedAt ? formatDate(c.issuedAt) : c ? 'Pending release' : '08-Oct-2026',
		trainer: (t && store.trainerInfo(t.trainer)?.name) ?? 'Learning & Development',
		number: c?.number || 'CERT-2026-00000',
		code: c?.code ?? 'SAMPLE00',
		revoked: c?.status === 'revoked'
	});
</script>

<div class="relative shrink-0 overflow-hidden" style="width: {W * scale}px; height: {H * scale}px">
	<div class="cert cert-{d} absolute left-0 top-0 origin-top-left" style="width: {W}px; height: {H}px; transform: scale({scale})">
		{#if d === 'classic'}
			<div class="frame">
				<div class="inner">
					<p class="eyebrow">Learning &amp; Development</p>
					<h1 class="title">Certificate of Completion</h1>
					<p class="lead">This is to certify that</p>
					<p class="name">{v.name}</p>
					<p class="lead">has successfully completed</p>
					<p class="course">{v.course}</p>
					<p class="meta">{v.hours} hours · completed {v.date}</p>
					<div class="foot">
						<div class="sign"><span></span>{v.trainer}<small>Trainer</small></div>
						<div class="seal" aria-hidden="true"><div>★</div></div>
						<div class="sign"><span></span>Head of L&amp;D<small>Learning &amp; Development</small></div>
					</div>
					<p class="ref">{v.number} · Verification code {v.code}</p>
				</div>
			</div>
		{:else if d === 'modern'}
			<div class="band" aria-hidden="true"><div class="dots"></div><p>L&amp;D</p></div>
			<div class="body">
				<p class="eyebrow">Certificate of completion</p>
				<p class="name">{v.name}</p>
				<div class="rule"></div>
				<p class="lead">has completed</p>
				<p class="course">{v.course}</p>
				<div class="facts">
					<div><small>Hours</small>{v.hours}</div>
					<div><small>Date</small>{v.date}</div>
					<div><small>Trainer</small>{v.trainer}</div>
				</div>
				<p class="ref">{v.number}<span>Verify with code {v.code}</span></p>
			</div>
		{:else}
			<div class="line">
				<p class="eyebrow">Certificate</p>
				<p class="name">{v.name}</p>
				<p class="lead">completed <b>{v.course}</b> · {v.hours} hours</p>
				<div class="row">
					<span>{v.date}</span>
					<span>{v.trainer}</span>
					<span>{v.number} · {v.code}</span>
				</div>
			</div>
		{/if}
		{#if v.revoked}<div class="void" aria-label="Revoked">REVOKED</div>{/if}
	</div>
</div>

<style>
	.cert {
		background: #ffffff;
		color: #1f2937;
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
	}
	.void {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font: 800 140px/1 system-ui, sans-serif;
		letter-spacing: 0.1em;
		color: rgba(208, 59, 59, 0.22);
		transform: rotate(-18deg);
		pointer-events: none;
	}

	/* Classic: cream paper, double gold border, serif type, a seal */
	.cert-classic {
		background: #fbf7ee;
		font-family: Georgia, 'Times New Roman', serif;
	}
	.cert-classic .frame {
		position: absolute;
		inset: 28px;
		border: 3px solid #b08d3a;
		padding: 10px;
	}
	.cert-classic .inner {
		height: 100%;
		border: 1px solid #b08d3a;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: 10px;
		padding: 40px 80px;
	}
	.cert-classic .eyebrow {
		font-size: 16px;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: #8a6d24;
	}
	.cert-classic .title {
		font-size: 54px;
		color: #3b2f12;
	}
	.cert-classic .lead {
		font-size: 20px;
		font-style: italic;
		color: #6b5a33;
	}
	.cert-classic .name {
		font-size: 50px;
		font-style: italic;
		color: #1f2937;
		border-bottom: 1px solid #b08d3a;
		padding: 0 40px 6px;
	}
	.cert-classic .course {
		font-size: 30px;
		font-weight: bold;
		color: #3b2f12;
	}
	.cert-classic .meta {
		font-size: 16px;
		color: #6b5a33;
	}
	.cert-classic .foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		width: 100%;
		margin-top: 26px;
	}
	.cert-classic .sign {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 240px;
		font-size: 17px;
		color: #1f2937;
	}
	.cert-classic .sign span {
		width: 100%;
		border-top: 1px solid #6b5a33;
		margin-bottom: 6px;
	}
	.cert-classic .sign small {
		font-size: 12px;
		color: #8a6d24;
	}
	.cert-classic .seal {
		width: 110px;
		height: 110px;
		border-radius: 50%;
		background: radial-gradient(circle, #e2c46d, #b08d3a);
		box-shadow: 0 0 0 6px #fbf7ee, 0 0 0 8px #b08d3a;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff8e1;
		font-size: 44px;
	}
	.cert-classic .ref {
		font-family: ui-monospace, monospace;
		font-size: 12px;
		color: #8a6d24;
		margin-top: 8px;
	}

	/* Modern: a primary band with the dot matrix, clean sans type */
	.cert-modern .band {
		position: absolute;
		inset: 0 auto 0 0;
		width: 280px;
		background: linear-gradient(160deg, #2a78d6, #104281);
		overflow: hidden;
	}
	.cert-modern .dots {
		position: absolute;
		inset: 0;
		background-image: radial-gradient(circle, rgba(255, 255, 255, 0.35) 2px, transparent 2.6px);
		background-size: 18px 18px;
		mask-image: linear-gradient(to top left, #000, transparent 70%);
	}
	.cert-modern .band p {
		position: absolute;
		left: 40px;
		bottom: 40px;
		font-size: 44px;
		font-weight: 800;
		color: #ffffff;
		letter-spacing: 0.04em;
	}
	.cert-modern .body {
		position: absolute;
		inset: 0 0 0 280px;
		padding: 90px 90px 70px;
		display: flex;
		flex-direction: column;
	}
	.cert-modern .eyebrow {
		font-size: 15px;
		font-weight: 700;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: #2a78d6;
	}
	.cert-modern .name {
		margin-top: 28px;
		font-size: 58px;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.1;
	}
	.cert-modern .rule {
		width: 80px;
		height: 6px;
		border-radius: 3px;
		background: #2a78d6;
		margin: 26px 0;
	}
	.cert-modern .lead {
		font-size: 18px;
		color: #64748b;
	}
	.cert-modern .course {
		font-size: 32px;
		font-weight: 700;
		color: #0f172a;
		margin-top: 4px;
	}
	.cert-modern .facts {
		display: flex;
		gap: 56px;
		margin-top: auto;
		font-size: 19px;
		font-weight: 600;
		color: #0f172a;
	}
	.cert-modern .facts small {
		display: block;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: #64748b;
		margin-bottom: 4px;
	}
	.cert-modern .ref {
		margin-top: 36px;
		display: flex;
		justify-content: space-between;
		font-family: ui-monospace, monospace;
		font-size: 13px;
		color: #64748b;
		border-top: 1px solid #e2e8f0;
		padding-top: 14px;
	}

	/* Minimal: thin lines, lots of white space */
	.cert-minimal .line {
		position: absolute;
		inset: 60px;
		border: 1px solid #cbd5e1;
		padding: 90px 100px 60px;
		display: flex;
		flex-direction: column;
	}
	.cert-minimal .eyebrow {
		font-size: 14px;
		letter-spacing: 0.5em;
		text-transform: uppercase;
		color: #94a3b8;
	}
	.cert-minimal .name {
		margin-top: 60px;
		font-size: 64px;
		font-weight: 300;
		color: #0f172a;
	}
	.cert-minimal .lead {
		margin-top: 18px;
		font-size: 22px;
		font-weight: 300;
		color: #475569;
	}
	.cert-minimal .lead b {
		font-weight: 600;
		color: #0f172a;
	}
	.cert-minimal .row {
		margin-top: auto;
		display: flex;
		justify-content: space-between;
		border-top: 1px solid #e2e8f0;
		padding-top: 16px;
		font-size: 14px;
		color: #64748b;
	}
</style>
