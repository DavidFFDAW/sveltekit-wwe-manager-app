<script lang="ts">
	import { page } from '$app/state';
	import PageWrapper from '$lib/components/page-wrapper/page-wrapper.svelte';
	import Image from '$lib/components/visual/image.svelte';
	let { data, children } = $props();
	const statistics = $derived([
		{ title: 'Reinado más largo', reign: data.championship_stats.longestReign, metric: 'days' },
		{ title: 'Reinado más corto', reign: data.championship_stats.shortestReign, metric: 'days' },
		{
			title: 'Más defensas titulares',
			reign: data.championship_stats.moreDefencesReign,
			metric: 'defences'
		}
	]);

	let currentYear = $derived(
		Number(
			page.url.searchParams.has('year')
				? page.url.searchParams.get('year')
				: new Date().getFullYear()
		)
	);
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
	</header>

	{#if data.championshipData}
		{@const championship = data.championshipData}
		<section class="championship-summary w1" aria-labelledby="championship-name">
			<div class="championship-image">
				<Image
					src={championship.image}
					alt=""
					width="80"
					height="80"
					fallback="/unknown-championship.webp"
				/>
			</div>
			<div class="championship-info">
				<p class="championship-label">Campeonato en revisión</p>
				<h2 id="championship-name">
					{championship.name || championship.short_title || 'Campeonato'}
				</h2>
				<ul class="championship-tags" aria-label="Datos del campeonato">
					{#if championship.brand}
						<li class="championship-brand">{championship.brand}</li>
					{/if}
					{#if championship.gender === 'M' || championship.gender === 'F'}
						<li>{championship.gender === 'F' ? 'Femenino' : 'Masculino'}</li>
					{/if}
					<li>{championship.tag ? 'Por parejas' : 'Individual'}</li>
					<li class:championship-active={championship.active}>
						{championship.active ? 'Activo' : 'Inactivo'}
					</li>
				</ul>
			</div>
		</section>
	{/if}

	<section class="championship-records w1" aria-labelledby="championship-records-title">
		<h2 id="championship-records-title">Récords históricos del campeonato</h2>
		<div class="records-grid">
			<article class="record-card">
				<h3>Más veces campeón</h3>
				{#if data.championship_stats.mostTimesChampion}
					{@const champion = data.championship_stats.mostTimesChampion}
					<div class="record-champions">
						<figure>
							<img
								class="record-image"
								src={champion.wrestler_image ?? ''}
								alt={champion.name}
								width="36"
								height="36"
							/>
							<figcaption class="record-name">{champion.name}</figcaption>
						</figure>
					</div>
					<p class="record-value">
						{champion.total_reigns}
						{champion.total_reigns === 1 ? 'reinado' : 'reinados'}
					</p>
					<p class="record-detail">
						{champion.total_days}
						{champion.total_days === 1 ? 'día acumulado' : 'días acumulados'}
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
								<img
									class="record-image"
									src={reign.Wrestler.image_name ?? ''}
									alt={reign.Wrestler.name}
									width="36"
									height="36"
								/>
								<figcaption class="record-name">{reign.Wrestler.name}</figcaption>
							</figure>
							{#if reign.Partner}
								<figure>
									<img
										class="record-image"
										src={reign.Partner.image_name ?? ''}
										alt={reign.Partner.name}
										width="36"
										height="36"
									/>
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

	<div class="w1 flex start acenter gap-small buttons year-buttons-container">
		{#each data.years as yr}
			<a
				href="?year={yr}"
				data-name="year"
				data-value={yr}
				class="btn filter"
				class:active={yr === currentYear}
				data-disabled={yr === currentYear}
				data-sveltekit-replacestate
				data-sveltekit-noscroll
			>
				{yr}
			</a>
		{/each}
	</div>

	<section class="championship-records championship-reigns-page-content">
		{@render children()}
	</section>
</PageWrapper>

<style>
	.championship-summary {
		display: flex;
		align-items: center;
		gap: 1rem;
		box-sizing: border-box;
		padding: 1rem;
		border: 1px solid #e2e8f0;
		border-left: 4px solid #1d4ed8;
		border-radius: 0.85rem;
		background: linear-gradient(120deg, #eff6ff, #fff);
	}
	.championship-image {
		flex: 0 0 80px;
	}
	.championship-image :global(img) {
		display: block;
		width: 80px;
		height: 80px;
		object-fit: contain;
	}
	.championship-info {
		min-width: 0;
	}
	.championship-label {
		margin: 0 0 0.25rem;
		font-size: 0.75rem;
		font-weight: 600;
		color: #475569;
	}
	.championship-info h2 {
		margin: 0;
		font-size: clamp(1.05rem, 2.5vw, 1.4rem);
		line-height: 1.3;
		color: #0f172a;
		overflow-wrap: anywhere;
	}
	.championship-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0.6rem 0 0;
		padding: 0;
		list-style: none;
	}
	.championship-tags li {
		padding: 0.2rem 0.5rem;
		border-radius: 0.35rem;
		background: #f1f5f9;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1.4;
		color: #475569;
		overflow-wrap: anywhere;
	}
	.championship-tags .championship-brand {
		background: #dbeafe;
		color: #1e40af;
	}
	.championship-tags .championship-active {
		background: #ecfdf5;
		color: #047857;
	}
	@media (max-width: 480px) {
		.championship-summary {
			align-items: flex-start;
			gap: 0.65rem;
			padding: 0.75rem;
		}
		.championship-image {
			flex-basis: 56px;
		}
		.championship-image :global(img) {
			width: 56px;
			height: 56px;
		}
	}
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
</style>
