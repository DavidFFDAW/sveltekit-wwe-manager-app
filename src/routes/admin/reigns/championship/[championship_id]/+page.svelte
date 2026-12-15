<script lang="ts">
	import ButtonCreate from '$lib/components/buttons/button-create.svelte';
	import ChampionshipReignCard from '../../championship-reign-card.svelte';
	let { data } = $props();

	const exportListedReigns = (event: Event) => {
		event.preventDefault();
		const reigns = data.reigns;
		const blob = new Blob([JSON.stringify(reigns, null, 4)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `reigns-${data.year}.json`;
		a.click();
		setTimeout(() => {
			URL.revokeObjectURL(url);
			a.remove();
		}, 100);
	};
</script>

{#if data.reigns.length > 0}
	<button type="button" class="btn button secondary" onclick={exportListedReigns}
		>Exportar reinados</button
	>
	<ul class="w1 championship-reigns-list">
		{#each data.reigns as reign}
			{@const isTag = reign.Partner && reign.Championship.tag}
			<li
				class="w1 championship-reign-item"
				data-championship-id={reign.championship_id}
				data-reign-id={reign.id}
			>
				<ChampionshipReignCard isTag={isTag as boolean} reign={reign as any} />
			</li>
		{/each}
	</ul>

	<!-- add graphic of the year to visualize reigns easier -->
	<div class="year-graph"></div>
{/if}

<ButtonCreate endpoint="/reigns/create" />

<style>
	:root {
		--background-color: #f9f9f9;
		--box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	}
	.championship-reigns-list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1rem;
	}

	.championship-reign-item {
		background-color: var(--background-color);
		border-radius: 0.5rem;
		padding: 1rem;
		box-shadow: var(--box-shadow);
	}
</style>
