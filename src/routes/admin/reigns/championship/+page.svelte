<script lang="ts">
	import ButtonCreate from '$lib/components/buttons/button-create.svelte';
	import PageWrapper from '$lib/components/page-wrapper/page-wrapper.svelte';
	import Image from '$lib/components/visual/image.svelte';
	import ChampionshipReignCard from '../championship-reign-card.svelte';

	let { data } = $props();
	const statistics = $derived([
		{ title: 'Reinado más largo', reign: data.reigns_panel.championship_stats.longestReign, metric: 'days' },
		{ title: 'Reinado más corto', reign: data.reigns_panel.championship_stats.shortestReign, metric: 'days' },
		{ title: 'Más defensas titulares', reign: data.reigns_panel.championship_stats.moreDefencesReign, metric: 'defences' }
	]);
</script>

<PageWrapper page="championship-reigns">
	<header class="championship-reign-page-header">
		<h1 class="w1">Reinados de Campeonatos</h1>
		<a class="btn info inline-block" href="/admin/reigns/rankings">
			<i class="bi bi-trophy"></i>
			<span class="tooltip">Rankings</span>
		</a>
		<a href="/admin/reigns/upsert" class="btn success inline-block">
			<i class="bi bi-plus"></i>
			<span class="tooltip">Nuevo reinado</span>
		</a>
		<!-- <HttpButton href="/api/reigns/update-days/current" icon="refresh">Actualizar días</HttpButton> -->
	</header>

	<section class="championship-records w1" aria-labelledby="championship-records-title">
		<h2 id="championship-records-title">Récords históricos del campeonato</h2>
		<div class="records-grid">
			<article class="record-card">
				<h3>Más veces campeón</h3>
				{#if data.reigns_panel.championship_stats.mostTimesChampion}
					{@const champion = data.reigns_panel.championship_stats.mostTimesChampion}
					<div class="record-champions">
						<figure>
							<Image src={champion.wrestler_image ?? ''} alt={champion.name} width="36" height="36" />
							<figcaption class="record-name">{champion.name}</figcaption>
						</figure>
					</div>
					<p class="record-value">
						{champion.total_reigns} {champion.total_reigns === 1 ? 'reinado' : 'reinados'}
					</p>
					<p class="record-detail">
						{champion.total_days} {champion.total_days === 1 ? 'día acumulado' : 'días acumulados'}
					</p>
				{:else}
					<p class="record-detail">Sin datos disponibles</p>
				{/if}
			</article>
			{#each statistics as statistic}
				<article class="record-card">
					<h3>{statistic.title}</h3>
					{#if statistic.reign}
						{@const reign = statistic.reign}
						<div class="record-champions">
							<figure>
								<Image src={reign.Wrestler.image_name ?? ''} alt={reign.Wrestler.name} width="36" height="36" />
								<figcaption class="record-name">{reign.Wrestler.name}</figcaption>
							</figure>
							{#if reign.Partner}
								<figure>
									<Image src={reign.Partner.image_name ?? ''} alt={reign.Partner.name} width="36" height="36" />
									<figcaption class="record-name">{reign.Partner.name}</figcaption>
								</figure>
							{/if}
						</div>
						{#if reign.Team}
							<p class="record-name">{reign.Team.name}</p>
						{/if}
						<p class="record-value">
							{#if statistic.metric === 'defences'}
								{reign.defences} {reign.defences === 1 ? 'defensa titular' : 'defensas titulares'}
							{:else}
								{reign.days} {reign.days === 1 ? 'día' : 'días'}
							{/if}
						</p>
						{#if reign.current}
							<p class="record-detail record-current">Reinado en curso</p>
						{/if}
					{:else}
						<p class="record-detail">Sin datos disponibles</p>
					{/if}
				</article>
			{/each}
		</div>
	</section>

	<form action="" method="get" class="w1 box">
		<input type="hidden" name="id" value={data.reigns_panel.championshipId} />
		<div class="w1 flex start acenter gap-small buttons year-buttons-container">
			{#each data.reigns_panel.years as yr}
				<button
					type="submit"
					name="year"
					value={yr}
					class="btn filter"
					class:active={yr === data.reigns_panel.currentYear}
					disabled={yr === data.reigns_panel.currentYear}
				>
					{yr}
				</button>
			{/each}
		</div>
	</form>

	<!-- <Debug datas={data.reigns_panel} /> -->

	{#if data.reigns_panel.reigns.length > 0}
		<div class="grouped-championship-reigns">
			<ul class="w1 championship-reigns-list">
				{#each data.reigns_panel.reigns as reign}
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
		</div>
	{/if}

	<ButtonCreate endpoint="/reigns/create" />
</PageWrapper>

<style>
	.championship-records {
		container-type: inline-size;
		margin-bottom: 1.25rem;
	}
	.championship-records h2 {
		margin: 0 0 0.65rem;
		font-size: 0.95rem;
		font-weight: 600;
		color: #475569;
	}
	.records-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.65rem;
	}
	.record-card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.45rem;
		min-width: 0;
		padding: 0.85rem;
		border: 1px solid #e2e8f0;
		border-radius: 0.85rem;
		background: linear-gradient(145deg, #fff, #f8fafc);
		box-shadow: 0 2px 6px rgb(15 23 42 / 4%);
		color: #0f172a;
	}
	.record-card h3 {
		order: -2;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.4;
		color: #475569;
	}
	.record-card p {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.record-champions {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		width: 100%;
	}
	.record-champions figure {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		min-width: 0;
	}
	.record-champions :global(img) {
		flex: 0 0 36px;
		width: 36px;
		height: 36px;
		object-fit: cover;
		object-position: top;
		border-radius: 50%;
		background: #e2e8f0;
	}
	.record-name {
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	.record-value {
		order: -1;
		font-size: 1.2rem;
		font-weight: 700;
		line-height: 1.3;
		letter-spacing: -0.025em;
		font-variant-numeric: tabular-nums;
		color: #1d4ed8;
	}
	.record-detail {
		font-size: 0.8125rem;
		line-height: 1.4;
		color: #64748b;
	}
	.record-card .record-current {
		padding: 0.15rem 0.45rem;
		border-radius: 0.35rem;
		background: #ecfdf5;
		color: #047857;
	}
	@container (min-width: 360px) {
		.records-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 960px) {
		.records-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	:root {
		--background-color: #f9f9f9;
		--box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	}

	.grouped-championship-reigns {
		display: flex;
		flex-direction: column;
		gap: 2rem;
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

	.grid.championships-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		place-items: stretch;
		gap: 12px;
	}

	.grid.championships-list a {
		width: 100%;
		height: 100%;
		min-height: 135px;
		max-height: 135px;
		display: flex;
		justify-content: space-around;
		flex-direction: column;
		align-items: center;
		gap: 15px;
		padding: 20px 15px;
		border-radius: 8px;
		background-color: #fff;
		border: 1px solid #ccc;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
		text-align: center;
	}

	.grid.championships-list a:hover {
		background-color: #e8f5fe;
		border-color: #00aaff;
		box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
	}

	.grid.championships-list a img {
		width: 80px;
		height: 60px;
		max-width: 80px;
		max-height: 80px;
		object-fit: contain;
	}
	.grid.championships-list a.inactive img {
		opacity: 0.5;
		filter: grayscale(60%);
	}
	.grid.championships-list a h2 {
		font-size: 1rem;
		color: #333;
		text-transform: uppercase;
		font-family: 'rumble';
		letter-spacing: -1px;
	}

	.grid.championships-list a .badge {
		position: absolute;
		top: 10px;
		right: 10px;
	}

	.grid.championships-list a .badge.badge-active {
		display: inline-block;
		font-size: 0.75rem;
		padding: 2px 10px;
		border-radius: 50px;
		background-color: #333;
		color: #fff;
	}
</style>
