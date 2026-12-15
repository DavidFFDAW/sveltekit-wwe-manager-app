<script lang="ts">
	import { goto } from '$app/navigation';
	import { errorimage } from '$lib/actions/error.image';
	import PageWrapper from '$lib/components/page-wrapper/page-wrapper.svelte';

	let { data } = $props();
	const dateFormatter = new Intl.DateTimeFormat('es-ES', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
		timeZone: 'Europe/Madrid'
	});
	const formatDate = (date: Date) => dateFormatter.format(date);
	const yearOf = (date: Date) => date.getUTCFullYear();
</script>

<svelte:head>
	<title>Reinados de {data.year}</title>
</svelte:head>

<PageWrapper page="reigns-year">
	<header class="year-header">
		<div>
			<h1>Reinados de {data.year}</h1>
			<p>Todos los reinados que estuvieron vigentes en algún momento del año.</p>
		</div>
		<label class="year-filter">
			<span>Año</span>
			<select
				name="year"
				value={data.year}
				onchange={(event) =>
					goto('/admin/reigns/year/' + event.currentTarget.value, {
						keepFocus: true,
						noScroll: true
					})}
			>
				{#each [...data.availableYears].reverse() as year}
					<option value={year}>{year}</option>
				{/each}
			</select>
		</label>
	</header>

	<p class="result-count" role="status">
		{data.yearReigns.length}
		{data.yearReigns.length === 1 ? 'reinado' : 'reinados'} en {data.year}
	</p>

	<p class="timeline-caption">
		Ordenados por fecha de inicio del reinado, del más antiguo al más reciente.
	</p>
	<ol class="reigns-timeline">
		{#each data.yearReigns as reign (reign.id)}
			<li class="reign-card">
				<div class="timeline-date">
					<time datetime={reign.won_date.toISOString()}>{formatDate(reign.won_date)}</time>
					<span>Inicio del reinado</span>
				</div>
				<article class="reign-content">
					<header class="championship">
						<img
							src={reign.Championship.image}
							alt=""
							width="80"
							height="60"
							use:errorimage={'/unknown-championship.webp'}
						/>
						<h2>
							<a href="/admin/reigns/championship/{reign.Championship.id}"
								>{reign.Championship.name}</a
							>
						</h2>
					</header>
					<div class="champions">
						<div class="portraits">
							<img
								src={reign.Wrestler.image_name}
								alt={reign.Wrestler.name}
								width="56"
								height="56"
								use:errorimage={'/vacant.webp'}
							/>
							{#if reign.Partner}
								<img
									src={reign.Partner.image_name}
									alt={reign.Partner.name}
									width="56"
									height="56"
									use:errorimage={'/vacant.webp'}
								/>
							{/if}
						</div>
						<div class="champion-names">
							<h3>
								{reign.Team?.name ??
									(reign.Partner
										? reign.Wrestler.name + ' & ' + reign.Partner.name
										: reign.Wrestler.name)}
							</h3>
							{#if reign.Team}
								<p>{reign.Wrestler.name}{reign.Partner ? ' & ' + reign.Partner.name : ''}</p>
							{/if}
						</div>
					</div>
					<div class="badges">
						<span class="badge" class:previous={yearOf(reign.won_date) < data.year}>
							{yearOf(reign.won_date) < data.year
								? 'Campeón al comenzar el año'
								: 'Ganado en este año'}
						</span>
						{#if reign.lost_date && yearOf(reign.lost_date) > data.year}
							<span class="badge previous">Continúa después del año</span>
						{:else if reign.lost_date}
							<span class="badge">Finalizado en este año</span>
						{:else}
							<span class="badge previous">Sin fecha de fin</span>
						{/if}
					</div>
					<dl>
						<div>
							<dt>Ganado</dt>
							<dd>{formatDate(reign.won_date)}</dd>
						</div>
						<div>
							<dt>Finalizado</dt>
							<dd>{reign.lost_date ? formatDate(reign.lost_date) : 'Sin fecha de fin'}</dd>
						</div>
					</dl>
				</article>
			</li>
		{:else}
			<li class="empty-state">
				No hay reinados registrados para {data.year}. Selecciona otro año para consultar sus
				reinados.
			</li>
		{/each}
	</ol>
</PageWrapper>

<style>
	.year-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 24px;
		flex-wrap: wrap;
	}
	.year-header p,
	.champions p {
		color: #64748b;
		margin-top: 6px;
	}
	.year-filter {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-weight: 600;
	}
	.year-filter select {
		min-width: 140px;
		padding: 10px 12px;
		border: 1px solid #cbd5e1;
		border-radius: 6px;
		background: white;
		color: #1e293b;
		font: inherit;
	}
	.result-count {
		margin: 24px 0 12px;
		color: #475569;
	}
	.timeline-caption {
		color: #64748b;
		font-size: 0.85rem;
		margin-bottom: 18px;
	}
	.reigns-timeline {
		list-style: none;
		padding: 0;
	}
	.reign-card {
		display: grid;
		grid-template-columns: 140px minmax(0, 1fr);
		position: relative;
		padding-bottom: 14px;
		color: #1e293b;
	}
	.timeline-date {
		position: relative;
		padding: 18px 24px 0 0;
		border-right: 2px solid #dbe4ef;
	}
	.timeline-date::after {
		content: '';
		position: absolute;
		right: -6px;
		top: 23px;
		width: 10px;
		height: 10px;
		background: #365a8a;
		border-radius: 50%;
		box-shadow: 0 0 0 4px #edf2fa;
	}
	.timeline-date time {
		display: block;
		font-size: 0.9rem;
		font-weight: 700;
	}
	.timeline-date span {
		display: block;
		margin-top: 4px;
		font-size: 0.75rem;
		color: #64748b;
	}
	.reign-content {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 12px 24px;
		margin-left: 22px;
		padding: 16px 20px;
		border: 1px solid #d9dde2;
		border-radius: 8px;
		background: #fff;
	}
	.champions {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.portraits {
		display: flex;
		flex-shrink: 0;
	}
	.portraits img {
		width: 56px;
		height: 56px;
		object-fit: cover;
		object-position: top;
		border: 2px solid #fff;
		border-radius: 50%;
		background: #edf2fa;
	}
	.portraits img + img {
		margin-left: -12px;
	}
	.champion-names {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.championship {
		display: flex;
		align-items: center;
		gap: 14px;
	}
	.championship img {
		object-fit: contain;
		flex-shrink: 0;
	}
	.championship h2 {
		font-size: 1rem;
	}
	.championship a {
		color: inherit;
	}
	.champions h3 {
		font-size: 1rem;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.badge {
		padding: 5px 9px;
		border-radius: 6px;
		background: #edf7f0;
		color: #28613b;
		font-size: 0.75rem;
	}
	.badge.previous {
		background: #edf2fa;
		color: #365a8a;
	}
	dl {
		margin: 0;
		font-size: 0.85rem;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 6px 12px;
		padding: 4px 0;
	}
	dt {
		color: #64748b;
	}
	dd {
		margin: 0;
		font-weight: 600;
	}
	.empty-state {
		grid-column: 1 / -1;
		padding: 32px;
		border: 1px dashed #cbd5e1;
		border-radius: 10px;
		text-align: center;
		color: #64748b;
	}
	@media (max-width: 760px) {
		.reign-card {
			grid-template-columns: 1fr;
			padding-left: 18px;
			border-left: 2px solid #dbe4ef;
		}
		.timeline-date {
			border: 0;
			padding: 0 0 10px;
		}
		.timeline-date::after {
			left: -24px;
			right: auto;
			top: 5px;
		}
		.timeline-date span {
			display: none;
		}
		.reign-content {
			margin: 0;
			grid-template-columns: 1fr;
			padding: 14px;
		}
	}
</style>
