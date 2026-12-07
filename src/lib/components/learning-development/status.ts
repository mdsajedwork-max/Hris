import type { BadgeStatus } from '$lib/components/ui/Badge.svelte';
import type { TrainingStatus } from '$lib/data/learning-development/training/types';

export const STATUS_BADGE: Record<TrainingStatus, BadgeStatus> = {
	draft: 'neutral',
	pending: 'Late',
	published: 'Present',
	archived: 'Weekend'
};
